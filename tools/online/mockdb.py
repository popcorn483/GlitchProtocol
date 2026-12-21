# a stand-in for the Firebase Realtime Database's web API, enough for js/online.js: PUT / DELETE a record, and a Server-Sent Events
# stream of the list ('put' events), with CORS as Firebase sends it
import json, time, threading, queue, re, sys
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
DATA = {}; SUBS = []; LOCK = threading.Lock(); LOG = []
def now(): return int(time.time() * 1000)
def resolve(v):
    if isinstance(v, dict):
        if v == {'.sv': 'timestamp'}: return now()
        return {k: resolve(x) for k, x in v.items()}
    return v
def emit(path, data):
    msg = 'event: put\ndata: ' + json.dumps({'path': path, 'data': data}) + '\n\n'
    with LOCK:
        for q in list(SUBS): q.put(msg)
class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*'); self.send_header('Access-Control-Allow-Methods', 'GET,PUT,PATCH,DELETE,OPTIONS'); self.send_header('Access-Control-Allow-Headers', 'Content-Type')
    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.send_header('Content-Length', '0'); self.end_headers()
    def body(self):
        n = int(self.headers.get('Content-Length') or 0); return self.rfile.read(n).decode() if n else ''
    def reply(self, code, obj):
        b = json.dumps(obj).encode(); self.send_response(code); self.cors(); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path.split('?')[0] != '/glitch/players.json': return self.reply(404, None)
        if 'text/event-stream' not in (self.headers.get('Accept') or ''): return self.reply(200, DATA or None)
        self.send_response(200); self.cors(); self.send_header('Content-Type', 'text/event-stream'); self.send_header('Cache-Control', 'no-cache'); self.end_headers()
        q = queue.Queue()
        with LOCK: SUBS.append(q); snap = json.loads(json.dumps(DATA))
        try:
            self.wfile.write(('event: put\ndata: ' + json.dumps({'path': '/', 'data': snap or None}) + '\n\n').encode()); self.wfile.flush()
            while True:
                try: m = q.get(timeout=20)
                except queue.Empty: m = 'event: keep-alive\ndata: null\n\n'
                self.wfile.write(m.encode()); self.wfile.flush()
        except Exception: pass
        finally:
            with LOCK:
                if q in SUBS: SUBS.remove(q)
    def do_PUT(self):
        m = re.match(r'^/glitch/players/([a-z0-9]{16})\.json', self.path)
        if not m: return self.reply(400, {'error': 'path'})
        try: d = resolve(json.loads(self.body()))
        except Exception: return self.reply(400, {'error': 'json'})
        ok = isinstance(d, dict) and set(d) <= {'x', 'y', 'z', 'r', 'w', 'f', 'l', 't'} and all(k in d for k in 'xyzrt')
        if not ok: return self.reply(401, {'error': 'Permission denied'})
        DATA[m.group(1)] = d; LOG.append(('put', m.group(1), now())); emit('/' + m.group(1), d); self.reply(200, d)
    def do_DELETE(self):
        m = re.match(r'^/glitch/players/([a-z0-9]{16})\.json', self.path)
        if not m: return self.reply(400, {'error': 'path'})
        DATA.pop(m.group(1), None); LOG.append(('del', m.group(1), now())); emit('/' + m.group(1), None); self.reply(200, None)
srv = ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8765), H); srv.daemon_threads = True
print('mock db up', flush=True); srv.serve_forever()
