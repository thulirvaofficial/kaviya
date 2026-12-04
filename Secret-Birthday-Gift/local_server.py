import http.server
import json
import os
import socketserver

PORT = 8080
BASE_DIR = os.path.dirname(os.path.abspath(__file__))


class AdminSaveHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def do_POST(self):
        if self.path == "/api/save-config":
            length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(length).decode("utf-8")
            try:
                config = json.loads(body)
                cfg_path = os.path.join(BASE_DIR, "site-config.js")
                with open(cfg_path, "w", encoding="utf-8") as f:
                    f.write("// Auto-generated site configuration overrides (editable via Admin Panel)\n")
                    f.write("window.SITE_CONFIG_OVERRIDE = " + json.dumps(config, indent=2, ensure_ascii=False) + ";\n")

                drone_photo = (config.get("images") or {}).get("dronePhoto")
                if drone_photo and drone_photo.startswith("data:image/"):
                    photo_path = os.path.join(BASE_DIR, "photo.js")
                    with open(photo_path, "w", encoding="utf-8") as f:
                        f.write("window.PHOTO_SRC = " + json.dumps(drone_photo) + ";\n")

                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(b'{"ok":true}')
            except Exception as exc:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"ok": False, "error": str(exc)}).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()


if __name__ == "__main__":
    with socketserver.TCPServer(("", PORT), AdminSaveHandler) as httpd:
        print(f"Serving Love & Panda site with Admin code-save at http://localhost:{PORT}")
        httpd.serve_forever()

