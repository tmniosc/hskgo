# hskgo · Luyện tập HSK theo cấp

Trang luyện tập HSK (bản 3.0), mỗi cấp một trang riêng. Học xong cấp n rồi lên cấp n+1.

| Đường dẫn | Nội dung |
|---|---|
| `/` | Danh sách các cấp |
| `/hsk1/` | HSK 1: 9 bài luyện tập, 300 từ (theo HSK Sheet, hsk.zira.vn), luyện gõ, mẹo nhớ 248 chữ Hán |
| `/hsk2/` | HSK 2: 9 bài luyện tập, 200 từ mới (đề cương 2025) + bảng ôn HSK 1, luyện gõ, mẹo nhớ 123 chữ mới |

## Cấu trúc

```
src/
  index.html        danh sách cấp
  hsk1/index.html   trang HSK 1: dữ liệu bài tập + cấu hình LEVEL
  hsk2/index.html   trang HSK 2
  assets/hsk.css    theme chung (noir, Google Sans, góc vuông)
  assets/hsk.js     phần chạy chung: dựng 9 bài, bảng từ mới, luyện gõ, mẹo nhớ
  data/             danh sách từ (hsk1-300.js, hsk2-200.js) và mẹo nhớ chữ (meo-hsk1.js, meo-hsk2.js)
```

Thêm một cấp mới: tạo `data/hskN-….js` (danh sách từ) và `data/meo-hskN.js` (mẹo cho chữ mới của cấp),
chép `hsk2/index.html` thành `hskN/index.html` rồi thay dữ liệu bài và cấu hình `LEVEL`,
thêm thẻ ở `src/index.html` và link ở thanh chọn cấp của các trang.

Tiến độ luyện gõ và chữ đã nhớ lưu trong trình duyệt (localStorage), mỗi cấp một khóa riêng.

## Xem thử

Trang đọc file `.js` riêng nên phải mở qua http, không mở file trực tiếp. Trên Windows: double-click `run.bat`. Hoặc:

```bash
python serve.py --open
```

Server không cache, cổng mặc định 8000 (bận thì tự lấy cổng kế tiếp).

## Đăng lên GitHub Pages

Một lần: trong Settings → Pages của repo, chọn Source là **GitHub Actions**.
Sau đó đẩy lên nhánh `main`: `.github/workflows/pages.yml` chép `src/` lên Pages.
