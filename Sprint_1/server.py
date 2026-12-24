#!/usr/bin/env python3
"""Static file server + SQLite persistence API for LocalRig."""
import json
import os
import sqlite3
import time
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

DB_PATH = os.path.join(os.path.dirname(__file__), "prefs.db")
CACHE_TTL_SECONDS = 3600  # 60 minutes


def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS user_prefs (user_id TEXT PRIMARY KEY, data TEXT NOT NULL)"
        )
        conn.execute(
            "CREATE TABLE IF NOT EXISTS live_cache (key TEXT PRIMARY KEY, data TEXT NOT NULL, fetched_at INTEGER NOT NULL)"
        )


def get_cached_rates():
    now = int(time.time())
    with sqlite3.connect(DB_PATH) as conn:
        row = conn.execute("SELECT data, fetched_at FROM live_cache WHERE key = 'fx_rates'").fetchone()
        if row and (now - row[1]) < CACHE_TTL_SECONDS:
            return json.loads(row[0])
    try:
        with urllib.request.urlopen("https://open.er-api.com/v6/latest/EUR", timeout=5) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        rates = payload.get("rates", {})
        out = {"fetchedAt": now, "rates": {k: rates[k] for k in ("USD", "EUR", "GBP", "INR", "SGD", "AUD", "JPY", "THB") if k in rates}}
        with sqlite3.connect(DB_PATH) as conn:
            conn.execute(
                "INSERT INTO live_cache (key, data, fetched_at) VALUES ('fx_rates', ?, ?) "
                "ON CONFLICT(key) DO UPDATE SET data = excluded.data, fetched_at = excluded.fetched_at",
                (json.dumps(out), now),
            )
        return out
    except Exception:
        return json.loads(row[0]) if row else {"fetchedAt": now, "rates": {}}


class Handler(SimpleHTTPRequestHandler):
    def _send_json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/rates":
            return self._send_json(200, get_cached_rates())
        if parsed.path == "/api/parts":
            return self._send_json(200, {"fetchedAt": int(time.time()), "ttlSeconds": CACHE_TTL_SECONDS, "overrides": {}})
        if parsed.path == "/api/prefs":
            user = parse_qs(parsed.query).get("user", [""])[0].strip()
            if not user:
                return self._send_json(400, {"error": "missing user"})
            with sqlite3.connect(DB_PATH) as conn:
                row = conn.execute("SELECT data FROM user_prefs WHERE user_id = ?", (user,)).fetchone()
            return self._send_json(200, json.loads(row[0]) if row else {})
        return super().do_GET()

    def do_POST(self):
        if urlparse(self.path).path == "/api/prefs":
            length = int(self.headers.get("Content-Length", "0"))
            payload = json.loads(self.rfile.read(length) or b"{}")
            user = (payload.get("user") or "").strip()
            if not user:
                return self._send_json(400, {"error": "missing user"})
            data = json.dumps(payload.get("data", {}))
            with sqlite3.connect(DB_PATH) as conn:
                conn.execute(
                    "INSERT INTO user_prefs (user_id, data) VALUES (?, ?) "
                    "ON CONFLICT(user_id) DO UPDATE SET data = excluded.data",
                    (user, data),
                )
            return self._send_json(200, {"ok": True})
        self.send_error(404)


if __name__ == "__main__":
    init_db()
    os.chdir(os.path.dirname(__file__) or ".")
    ThreadingHTTPServer(("0.0.0.0", 80), Handler).serve_forever()
