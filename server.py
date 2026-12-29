#!/usr/bin/env python3
import os, sys, json, pty, signal, struct, fcntl, termios, select, subprocess, threading, hashlib, base64, shutil, time, platform, getpass
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs, unquote

ROOT = os.path.dirname(os.path.abspath(__file__))
HOST = os.environ.get("AI_DESKTOP_HOST", "127.0.0.1")
PORT = int(os.environ.get("AI_DESKTOP_PORT", "8787"))
HOME = os.path.expanduser("~")

def set_winsize(fd, rows, cols):
    try:
        fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", rows, cols, 0, 0))
    except Exception:
        pass

def safe_path(path_str):
    # Allow absolute paths, but default to HOME for relative
    if not path_str:
        return HOME
    p = os.path.expanduser(path_str)
    if not os.path.isabs(p):
        p = os.path.join(HOME, p)
    return os.path.realpath(p)

def list_dir(path):
    p = safe_path(path)
    items = []
    try:
        with os.scandir(p) as it:
            for entry in it:
                try:
                    st = entry.stat(follow_symlinks=False)
                    items.append({
                        "name": entry.name,
                        "path": entry.path,
                        "isDir": entry.is_dir(follow_symlinks=False),
                        "isFile": entry.is_file(follow_symlinks=False),
                        "size": st.st_size,
                        "mtime": int(st.st_mtime),
                        "hidden": entry.name.startswith('.')
                    })
                except Exception:
                    pass
    except Exception as e:
        return {"ok": False, "error": str(e), "path": p, "items": []}
    items.sort(key=lambda x: (not x["isDir"], x["name"].lower()))
    return {"ok": True, "path": p, "items": items}

def system_info():
    disk = shutil.disk_usage(HOME)
    return {
        "ok": True,
        "user": getpass.getuser(),
        "home": HOME,
        "cwd": os.getcwd(),
        "platform": platform.system(),
        "platformRelease": platform.release(),
        "hostname": socket_hostname(),
        "shell": os.environ.get("SHELL", "/bin/bash"),
        "python": sys.version.split()[0],
        "disk": {
            "total": disk.total,
            "used": disk.used,
            "free": disk.free
        }
    }

def socket_hostname():
    try:
        import socket
        return socket.gethostname()
    except Exception:
        return "localhost"

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, fmt, *args):
        sys.stderr.write("[ai-desktop] " + (fmt % args) + "\n")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, obj, code=200):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/ws/terminal":
            return self.handle_ws_terminal()
        if parsed.path == "/api/health":
            return self._send_json({"ok": True, "version": "1.4.0", "realTerminal": True})
        if parsed.path == "/api/system":
            return self._send_json(system_info())
        if parsed.path == "/api/files":
            qs = parse_qs(parsed.query)
            path = qs.get("path", [HOME])[0]
            return self._send_json(list_dir(path))
        if parsed.path == "/api/read":
            qs = parse_qs(parsed.query)
            path = safe_path(qs.get("path", [""])[0])
            try:
                with open(path, "r", encoding="utf-8", errors="replace") as f:
                    data = f.read(200000)
                return self._send_json({"ok": True, "path": path, "content": data})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e), "path": path}, 400)
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b"{}"
        try:
            data = json.loads(raw.decode("utf-8", errors="replace"))
        except Exception:
            data = {}
        if parsed.path == "/api/mkdir":
            p = safe_path(data.get("path", ""))
            try:
                os.makedirs(p, exist_ok=True)
                return self._send_json({"ok": True, "path": p})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)
        if parsed.path == "/api/write":
            p = safe_path(data.get("path", ""))
            content = data.get("content", "")
            try:
                os.makedirs(os.path.dirname(p), exist_ok=True)
                with open(p, "w", encoding="utf-8") as f:
                    f.write(content)
                return self._send_json({"ok": True, "path": p})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)
        if parsed.path == "/api/delete":
            p = safe_path(data.get("path", ""))
            try:
                if os.path.isdir(p) and not os.path.islink(p):
                    shutil.rmtree(p)
                else:
                    os.remove(p)
                return self._send_json({"ok": True, "path": p})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)
        if parsed.path == "/api/move":
            src = safe_path(data.get("src", ""))
            dst = safe_path(data.get("dst", ""))
            try:
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.move(src, dst)
                return self._send_json({"ok": True, "src": src, "dst": dst})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)
        return self._send_json({"ok": False, "error": "Not found"}, 404)

    def handle_ws_terminal(self):
        key = self.headers.get("Sec-WebSocket-Key")
        if not key:
            self.send_error(400, "Missing Sec-WebSocket-Key")
            return
        accept = base64.b64encode(hashlib.sha1((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()).digest()).decode()
        self.send_response(101, "Switching Protocols")
        self.send_header("Upgrade", "websocket")
        self.send_header("Connection", "Upgrade")
        self.send_header("Sec-WebSocket-Accept", accept)
        self.end_headers()
        self.wfile.flush()

        conn = self.connection
        conn.setblocking(True)
        master, slave = pty.openpty()
        set_winsize(master, 24, 80)
        shell = os.environ.get("SHELL", "/bin/bash")
        env = os.environ.copy()
        env.setdefault("TERM", "xterm-256color")
        env.setdefault("COLORTERM", "truecolor")
        env.setdefault("HOME", HOME)
        proc = subprocess.Popen(
            [shell, "-l"],
            stdin=slave, stdout=slave, stderr=slave,
            cwd=HOME,
            env=env,
            preexec_fn=os.setsid
        )
        os.close(slave)
        stop = threading.Event()

        def send_frame(opcode, payload=b""):
            if isinstance(payload, str):
                payload = payload.encode("utf-8", errors="replace")
            header = bytearray([0x80 | (opcode & 0x0F)])
            length = len(payload)
            if length < 126:
                header.append(length)
            elif length < (1 << 16):
                header.append(126); header.extend(struct.pack("!H", length))
            else:
                header.append(127); header.extend(struct.pack("!Q", length))
            try:
                conn.sendall(bytes(header) + payload)
            except Exception:
                stop.set()

        def read_ws():
            try:
                while not stop.is_set():
                    h = conn.recv(2)
                    if not h or len(h) < 2: break
                    b1, b2 = h[0], h[1]
                    opcode = b1 & 0x0F
                    masked = (b2 & 0x80) != 0
                    length = b2 & 0x7F
                    if length == 126:
                        length = struct.unpack("!H", conn.recv(2))[0]
                    elif length == 127:
                        length = struct.unpack("!Q", conn.recv(8))[0]
                    mask = conn.recv(4) if masked else b""
                    data = b""
                    while len(data) < length:
                        chunk = conn.recv(length - len(data))
                        if not chunk: break
                        data += chunk
                    if masked:
                        data = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
                    if opcode == 0x8: break
                    if opcode == 0x9: send_frame(0xA, data); continue
                    if opcode == 0x1:
                        try:
                            msg = json.loads(data.decode("utf-8", errors="replace"))
                        except Exception:
                            msg = {"type": "input", "data": data.decode("utf-8", errors="replace")}
                        if msg.get("type") == "input":
                            d = msg.get("data", "")
                            if d: os.write(master, d.encode("utf-8", errors="replace"))
                        elif msg.get("type") == "resize":
                            cols = int(msg.get("cols", 80)); rows = int(msg.get("rows", 24))
                            set_winsize(master, max(2, rows), max(2, cols))
                            try: os.killpg(os.getpgid(proc.pid), signal.SIGWINCH)
                            except Exception: pass
            except Exception:
                pass
            finally:
                stop.set()

        def read_pty():
            try:
                while not stop.is_set():
                    r, _, _ = select.select([master], [], [], 0.1)
                    if master in r:
                        try:
                            data = os.read(master, 4096)
                        except OSError:
                            break
                        if not data: break
                        send_frame(0x1, json.dumps({"type": "output", "data": data.decode("utf-8", errors="replace")}))
            except Exception:
                pass
            finally:
                stop.set()

        t1 = threading.Thread(target=read_ws, daemon=True)
        t2 = threading.Thread(target=read_pty, daemon=True)
        t1.start(); t2.start()
        try:
            while not stop.is_set() and proc.poll() is None:
                stop.wait(0.2)
        finally:
            stop.set()
            try: os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
            except Exception: pass
            try: os.close(master)
            except Exception: pass
            try: conn.close()
            except Exception: pass

class Server(ThreadingHTTPServer):
    allow_reuse_address = True

if __name__ == "__main__":
    os.chdir(ROOT)
    print(f"AI Desktop: http://{HOST}:{PORT}/")
    server = Server((HOST, PORT), Handler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
