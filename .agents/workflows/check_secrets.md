---
description: Kiểm tra code xem có hardcode access_token hoặc secret keys không, lệnh: /check_secrets
---

1. Sử dụng công cụ `grep_search` để tìm kiếm các từ khóa nhạy cảm trong toàn bộ thư mục dự án (sử dụng thư mục hiện tại làm gốc).
   Nên tìm các từ khóa sau với tùy chọn `CaseInsensitive` là `true`:
   - `access_token`
   - `secret_key`
   - `api_key`
   - `password`
   - `bearer`
   - `token`
   
   Loại trừ các thư mục không cần thiết thông qua tham số `Includes` ví dụ như bỏ qua `node_modules/*`, `dist/*`, `.git/*`.

2. Xem xét kỹ các kết quả trả về. Kiểm tra xem đó có phải là token thật đang bị hardcode hay không.
3. Bỏ qua các file `.env.example`, hoặc các biến có giá trị rỗng / biến môi trường như `process.env.ACCESS_TOKEN`.
4. Tổng hợp lại các file có chứa thông tin nhạy cảm và báo cáo lại cho người dùng bằng danh sách chi tiết các file và dòng code bị vi phạm.