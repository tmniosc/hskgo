# hskgo · Học HSK theo cấp

Trang học HSK (bản 3.0), mỗi cấp một trang riêng. Học xong cấp n rồi lên cấp n+1.
Mỗi trang có hai phần: **lý thuyết** ở trên (học theo câu: khối chức vụ, thẻ từ, thước 7±2; bảng từ mới; mẹo nhớ chữ Hán), **luyện tập** ở dưới (10 bài, bài 1 là luyện gõ từ mới).

| Đường dẫn | Lý thuyết | Luyện tập |
|---|---|---|
| `/` | Danh sách các cấp | |
| `/hsk1/` | 15 bài học, 14 mục ngữ pháp, 11 nhóm động từ, 6 bài luyện nói (953 câu); 300 từ (HSK Sheet, hsk.zira.vn); mẹo nhớ 248 chữ | 10 bài (bài 1: luyện gõ từ mới) |
| `/hsk2/` | 14 mục ngữ pháp, 4 nhóm động từ (211 câu); 200 từ mới (đề cương 2025) + bảng ôn HSK 1; mẹo nhớ 123 chữ mới | 10 bài (bài 1: luyện gõ từ mới) |
| `/hsk3/` | 11 mục ngữ pháp, 4 nhóm động từ (136 câu); 500 từ mới (đề cương 2025) + bảng ôn HSK 1–2; mẹo nhớ 284 chữ mới | 10 bài (bài 1: luyện gõ từ mới) |
| `/hsk4/` | 8 mục ngữ pháp, 2 nhóm động từ (80 câu); 1000 từ mới (đề cương 2025) + bảng ôn HSK 1–3; mẹo nhớ 441 chữ mới | 10 bài (bài 1: luyện gõ từ mới) |
| `/hsk5/` | 6 mục ngữ pháp (30 câu); 1600 từ mới (đề cương 2025) + bảng ôn HSK 1–4; mẹo nhớ 431 chữ mới | 10 bài (bài 1: luyện gõ từ mới) |
| `/hsk6/` | 5 mục ngữ pháp (25 câu); 1800 từ mới (đề cương 2025) + bảng ôn HSK 1–5; mẹo nhớ 413 chữ mới | 10 bài (bài 1: luyện gõ từ mới) |

Phần lý thuyết là kiến thức của trang cũ `xuexi_hanyu` (zh-svo · phân tích câu, zh-chunks · học theo từ),
chia theo cấp: mỗi câu tách sẵn từng từ, pinyin trên từng chữ, nhãn chức vụ (chủ ngữ, vị ngữ, tân ngữ,
bổ ngữ, định ngữ, trạng ngữ…) dưới mỗi từ, khung câu và bản dịch; mỗi mục có danh sách từ kèm nghĩa.
Nhóm ghi nhiều cấp (HSK2–4, HSK1–3) nằm ở trang của cấp thấp nhất.

## Cấu trúc

```
src/
  index.html             danh sách cấp
  hsk1/ … hsk6/          mỗi trang: lý thuyết (mẹo nhớ chữ → từ mới → bảng nhãn → ngữ pháp → động từ → bài học → luyện nói)
                         và luyện tập (10 bài: bài 1 luyện gõ từ mới, bài 2–10); dữ liệu bài tập + cấu hình LEVEL
  assets/hsk.css         theme chung (noir, Google Sans, góc vuông)
  assets/hsk.js          phần luyện tập: 10 bài (bài 1 luyện gõ từ mới), bảng từ mới, mẹo nhớ
  assets/lythuyet.js     phần lý thuyết
  assets/hanyu-syntax.js phân tích cú pháp câu (lấy nguyên từ xuexi_hanyu)
  data/hsk1-300.js … hsk6-1800-5.js  danh sách từ của từng cấp (HSK 5 chia 4 tệp, HSK 6 chia 5 tệp)
  data/meo-hsk1.js … meo-hsk6-2.js   mẹo nhớ chữ Hán mới của từng cấp (HSK 5, HSK 6 chia 2 tệp)
  data/lythuyet-hskN.js           lý thuyết từng cấp: nhóm, câu đã tách từ, từ điển
  data/hanyu-pos.js               bảng từ loại tính sẵn trên cả kho câu (để phân tích giống bản gốc)
tools/
  tach-ly-thuyet.py      tách data.json của xuexi_hanyu thành data/lythuyet-hskN.js
```

`data.json` gốc nằm trong lịch sử git của repo `englishgo` (trước là `language_study`), thư mục `xuexi_hanyu/src/hanyu/`.
Muốn dựng lại phần lý thuyết: lấy file đó ra rồi chạy `python tools/tach-ly-thuyet.py <đường dẫn data.json>`.

Thêm phần luyện tập cho một cấp: tạo `data/hskN-….js` (danh sách từ) và `data/meo-hskN.js` (mẹo cho chữ
mới của cấp), lấy `hsk2/index.html` làm mẫu cho `hskN/index.html`, thay dữ liệu bài và cấu hình `LEVEL`.

Tiến độ luyện gõ, chữ đã nhớ và các nút bật/tắt của phần lý thuyết lưu trong trình duyệt (localStorage).

## Xem thử

Trang đọc file `.js` riêng nên phải mở qua http, không mở file trực tiếp. Trên Windows: double-click `run.bat`. Hoặc:

```bash
python serve.py --open
```

Server không cache, cổng mặc định 8000 (bận thì tự lấy cổng kế tiếp).

## Đăng lên GitHub Pages

Một lần: trong Settings → Pages của repo, chọn Source là **GitHub Actions**.
Sau đó đẩy lên nhánh `main`: `.github/workflows/pages.yml` chép `src/` lên Pages.
