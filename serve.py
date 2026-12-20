"""Serve trang Luyện tập HSK (thư mục src/) để xem thử trên máy, không cache.

    python serve.py           # cổng 8000; bận thì tự lấy cổng trống kế tiếp
    python serve.py 8080      # đúng cổng 8080, bận thì báo lỗi
    python serve.py --open    # mở luôn trang trên trình duyệt

Đường dẫn giống hệt GitHub Pages: / là src/index.html (danh sách cấp),
/hsk1/ là src/hsk1/, /hsk2/ là src/hsk2/…

`python -m http.server` không gửi Cache-Control, nên trình duyệt tự đoán thời hạn
cache: sửa xong một file thì trang trộn HTML cũ với JS mới. Script này gửi
`Cache-Control: no-cache` cho mọi file; file không đổi thì server trả 304 nên vẫn nhanh.
"""
import argparse
import functools
import http.server
import socket
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent / "src"
DEFAULT_PORT = 8000
PORT_TRIES = 20


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


class Server(http.server.ThreadingHTTPServer):
    # Trên Windows SO_REUSEADDR cho hai server cùng nghe một cổng; tắt đi để cổng bận thì báo lỗi thật.
    allow_reuse_address = False


def in_use(port):
    """Có gì đang nghe ở cổng này không (thử cả IPv4 lẫn IPv6)."""
    for host in ("127.0.0.1", "::1"):
        try:
            with socket.create_connection((host, port), timeout=0.3):
                return True
        except OSError:
            pass
    return False


def bind(port, fixed):
    handler = functools.partial(Handler, directory=str(ROOT))
    ports = [port] if fixed else range(port, port + PORT_TRIES)
    for p in ports:
        if not in_use(p):
            try:
                return Server(("", p), handler)
            except OSError:
                pass
        if fixed:
            sys.exit(f"Cổng {p} đang bận. Tắt server đang chạy ở cổng đó hoặc chọn cổng khác.")
    sys.exit(f"Không tìm được cổng trống từ {port} tới {port + PORT_TRIES - 1}.")


def main():
    ap = argparse.ArgumentParser(description="Serve trang Luyện tập HSK, không cache.")
    ap.add_argument("port", nargs="?", type=int, help=f"cổng (mặc định {DEFAULT_PORT}, bận thì lấy cổng kế tiếp)")
    ap.add_argument("--open", action="store_true", help="mở trang trên trình duyệt")
    args = ap.parse_args()

    httpd = bind(args.port or DEFAULT_PORT, fixed=args.port is not None)
    url = f"http://localhost:{httpd.server_address[1]}/"
    with httpd:
        print(f"Đang serve {ROOT}", flush=True)
        print(f"Mở {url}  (Ctrl+C hoặc đóng cửa sổ để dừng)", flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nĐã dừng.")


if __name__ == "__main__":
    main()
