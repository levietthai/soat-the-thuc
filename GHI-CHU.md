# Soát thể thức văn bản: ghi chú

Trang web giúp soát thể thức văn bản hành chính (file Word .docx) theo **Nghị định 30/2020/NĐ-CP, Phụ lục I**.
File chỉ được đọc ngay trên máy, không gửi đi đâu. Đây là công cụ **hỗ trợ soát**, không thay việc kiểm tra của người soạn và văn thư.

- Quy tắc cập nhật ngày: **24/12/2026** (sửa trong `src/soat/quy-tac.js`, biến `NGAY_CAP_NHAT`).
- Theo một bài viết, đến 02/12/2026 chưa có văn bản thay thế Nghị định 30. Bộ Nội vụ đã cho biết sẽ nghiên cứu sửa đổi, nên khi có văn bản mới thì cập nhật `quy-tac.js`.

## Dùng thử

- **Trên web:** https://levietthai.github.io/soat-the-thuc/ (file vẫn chỉ được đọc trong trình duyệt, không tải lên GitHub).
- **Không cần mạng:** bấm đúp `dist/index.html`. Có thể gửi riêng file này cho đồng nghiệp: chạy được không cần mạng, không cần cài gì.
- **File mẫu:** `mau-thu/dung-quy-dinh.docx` (đúng quy định) và `mau-thu/nhieu-loi.docx` (cố ý sai nhiều chỗ). Nội dung hoàn toàn giả.

## Làm tiếp (cần Node.js)

| Lệnh | Việc |
|---|---|
| `npm install` | Cài thư viện (chỉ lần đầu) |
| `npm run dev` | Chạy bản đang sửa, tự tải lại khi sửa code |
| `npm test` | Chạy kiểm thử tự động |
| `npm run build` | Tạo `dist/index.html` để gửi cho mọi người |
| `npm run mau-thu` | Tạo lại các file Word mẫu |

## Đăng lên web

- Code nằm ở kho công khai https://github.com/levietthai/soat-the-thuc.
- Mỗi lần đẩy code lên nhánh `main`, GitHub tự chạy `.github/workflows/dang-web.yml`: cài thư viện, chạy kiểm thử, đóng gói rồi cập nhật trang web, mất khoảng 1–2 phút. Kiểm thử không qua thì trang web giữ nguyên bản cũ.
- Xem tiến trình ở tab **Actions** của kho.
- Thư mục này đã đặt email ẩn của GitHub cho các lần lưu, nên lịch sử lưu không lộ email cá nhân.

## Cấu trúc

```
src/
  App.jsx, App.css        giao diện (React)
  soat/
    quy-tac.js            MỌI SỐ LIỆU QUY ĐỊNH: lề, phông, cỡ chữ, tên loại...
    doc-docx.js           đọc file .docx
    kieu-chu.js           tính định dạng thực tế (kiểu chữ kế thừa, định dạng trực tiếp)
    soat-trang.js         khổ giấy, lề, số trang
    soat-chu.js           phông, cỡ chữ, đoạn văn phần nội dung
    soat-thanh-phan.js    Quốc hiệu, Tiêu ngữ, số ký hiệu, ngày tháng, tên loại, nơi nhận, quyền hạn ký
scripts/                  tạo file Word mẫu
tests/                    kiểm thử tự động
mau-thu/                  file Word mẫu (CHỈ để file giả)
```

## Đang soát

- Khổ giấy A4 dọc; lề trên, dưới 20–25 mm, trái 30–35 mm, phải 15–20 mm. Phần sau phần đầu (thường là phụ lục) được đặt ngang; khi đó không soát lề, vì NĐ 30 không quy định lề riêng cho trang ngang.
- Phông Times New Roman. Cỡ chữ: phần nội dung 13–14 pt; chữ khác 11–14 pt, trừ chữ trong bảng nội dung (bảng số liệu, biểu mẫu). Khoảng 11–14 pt là công cụ tự đặt theo cỡ chữ của các thành phần thể thức, không phải một điều riêng của NĐ 30.
- Phụ lục: văn bản có từ hai phụ lục trở lên thì đánh số La Mã (Phụ lục I, II, III), theo Phụ lục I, mục III.1.a.
- Đoạn nội dung: canh đều hai lề, lùi đầu dòng 1 cm hoặc 1,27 cm, cách đoạn từ 6 pt, giãn dòng từ dòng đơn đến 1,5 dòng (Exactly thì từ 15 pt).
- Số trang: ở đầu trang, canh giữa, cỡ 13–14 pt, không hiện ở trang thứ nhất.
- Quốc hiệu, Tiêu ngữ (đúng chữ, gạch nối ngắn có dấu cách), số ký hiệu (số dưới 10 thêm số 0), địa danh và ngày tháng (dấu phẩy, số 0, chữ nghiêng), tên loại, trích yếu, nơi nhận (cỡ chữ, gạch đầu dòng, dấu chấm phẩy, dòng "Lưu"), quyền hạn ký (TM., KT., TL., TUQ., Q.).

## Hạn chế đã biết

- "Đoạn nội dung" được đoán là đoạn dài từ 90 ký tự trở lên, nằm ngoài bảng. Đoạn ngắn và đoạn trong bảng không bị soát canh lề, lùi dòng, giãn dòng.
- Các thành phần thể thức được nhận ra theo chữ viết (ví dụ dòng bắt đầu bằng "Số:"). Nếu nằm trong hộp văn bản hoặc là hình ảnh thì không nhận ra; công cụ sẽ báo "Không tìm thấy".
- Chưa tính định dạng đến từ kiểu bảng (table style), danh sách tự đánh số, tùy chọn "Don't add space between paragraphs of the same style".
- Số trang của văn bản lấy theo con số Word ghi lại lúc lưu file.
- "Bảng nội dung" được đoán là bảng không chứa thành phần thể thức nào (Quốc hiệu, số ký hiệu, ngày tháng, nơi nhận, quyền hạn ký...). Bảng phần đầu và bảng ký tên vẫn được soát cỡ chữ.
- Dòng đầu phụ lục được nhận ra khi đoạn bắt đầu bằng "Phụ lục" và số thứ tự, ví dụ "Phụ lục 1", "PHỤ LỤC II:". Chưa soát cỡ chữ, kiểu chữ của dòng này và của tên phụ lục.

## Việc cần làm tiếp

1. **Đối chiếu `quy-tac.js` với văn bản gốc Nghị định 30**, nhất là cỡ chữ trích yếu (đang để 13–14 pt) và các cỡ chữ ở Phụ lục I. Nên nhờ văn thư cùng xem.
2. Gom 10–20 lỗi cơ quan hay mắc nhất, từ văn bản bị trả lại (đã xóa thông tin), rồi bổ sung quy tắc cho đúng các lỗi đó.
3. Cho 2–3 đồng nghiệp dùng thử, so với kết quả soát tay.
4. Có thể thêm: soát dòng "Căn cứ" (chữ nghiêng, dấu chấm phẩy), tên cơ quan, dòng "Phụ lục" và tên phụ lục (sau khi đối chiếu văn bản gốc), chữ Unicode tổ hợp, màu chữ.

## Bảo mật

- Thư mục `mau-thu/` chỉ chứa văn bản tự soạn hoặc đã xóa hết thông tin thật.
- Khi chia sẻ code, chỉ gửi thư mục `soat-the-thuc`. Không gửi thư mục công việc bên ngoài.
- Không nhận soát văn bản mật.
- Kho GitHub đang công khai, ai cũng xem được code: không đưa văn bản thật, mật khẩu hay thông tin cá nhân vào kho.
