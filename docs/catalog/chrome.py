"""Minimal Chrome DevTools client (standard library only): starts a separate headless Chrome."""
import base64, json, os, socket, struct, subprocess, time, urllib.request

CHROME = os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")


class Chrome:
    def __init__(self, profile, size=(1600, 1200), port=9333):
        self.proc = subprocess.Popen(
            [CHROME, "--headless=new", f"--remote-debugging-port={port}", f"--user-data-dir={profile}",
             f"--window-size={size[0]},{size[1]}", "--lang=es-AR", "--no-first-run", "--use-angle=d3d11", "--ignore-gpu-blocklist",
             "--hide-scrollbars", "about:blank"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(60):
            try:
                tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json"))
                url = next(t["webSocketDebuggerUrl"] for t in tabs if t["type"] == "page")
                break
            except Exception:
                time.sleep(0.5)
        self.s = socket.create_connection(("127.0.0.1", port))
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET {url.split(str(port), 1)[1]} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nUpgrade: websocket\r\n"
                        f"Connection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        self.f = self.s.makefile("rb")
        while self.f.readline().strip():
            pass
        self.n = 0
        self.cmd("Page.enable")
        self.cmd("Runtime.enable")

    def _send(self, data):
        n = len(data)
        head = b"\x81" + (bytes([0x80 | n]) if n < 126 else b"\xfe" + struct.pack(">H", n) if n < 65536
                          else b"\xff" + struct.pack(">Q", n))
        self.s.sendall(head + b"\0\0\0\0" + data)

    def _recv(self):
        out = b""
        while True:
            a, b = self.f.read(2)
            n = b & 127
            if n == 126:
                n = struct.unpack(">H", self.f.read(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self.f.read(8))[0]
            d = self.f.read(n)
            if a & 15 in (0, 1):
                out += d
                if a & 128:
                    return json.loads(out)

    def cmd(self, method, **params):
        self.n += 1
        me = self.n
        self._send(json.dumps({"id": me, "method": method, "params": params}).encode())
        while True:
            r = self._recv()
            if r.get("id") == me:
                if "error" in r:
                    raise RuntimeError(r["error"])
                return r["result"]

    def js(self, code):
        r = self.cmd("Runtime.evaluate", expression=code, awaitPromise=True, returnByValue=True)
        if "exceptionDetails" in r:
            raise RuntimeError(json.dumps(r["exceptionDetails"])[:1500])
        return r["result"].get("value")

    def wait(self, cond, t=120):
        end = time.time() + t
        while time.time() < end:
            if self.js(cond):
                return
            time.sleep(0.4)
        raise TimeoutError(cond)

    def close(self):
        try:
            self.cmd("Browser.close")
        except Exception:
            pass
        try:
            self.proc.wait(5)
        except subprocess.TimeoutExpired:
            self.proc.kill()
