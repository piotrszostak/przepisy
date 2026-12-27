"""Serwer podglądu strony: jak `python3 -m http.server`, ale przeglądarka przed użyciem
zapamiętanego pliku zawsze pyta, czy się zmienił (inaczej telefon pokazuje stare pliki).

Użycie: python3 narzedzia/serwer-podgladu.py 8123
"""

import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class BezStarychPlikow(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), BezStarychPlikow).serve_forever()
