"""Local static server: python serve.py  ->  http://localhost:5173"""
import functools, http.server, pathlib


class Handler(http.server.SimpleHTTPRequestHandler):
    # some Windows setups report the wrong type for .js, which blocks ES modules
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}


handler = functools.partial(Handler, directory=str(pathlib.Path(__file__).parent))
print("Open http://localhost:5173")
http.server.ThreadingHTTPServer(("localhost", 5173), handler).serve_forever()
