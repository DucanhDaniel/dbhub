# Cấu hình TEMPLATE_MAP trong dataWriter.js

Tài liệu này mô tả chi tiết các thuộc tính (keys) được sử dụng để định cấu hình các template trong `TEMPLATE_MAP` tại `src/db/dataWriter.js`. Các cấu hình này điều khiển cách dữ liệu được lọc, chuẩn hóa và ghi vào cơ sở dữ liệu.

## Các thuộc tính cơ bản

### 1. `tableName` (String)
- **Mô tả:** Tên của bảng trong cơ sở dữ liệu mà dữ liệu sẽ được ghi vào.
- **Ví dụ:** `tableName: "fad_campaign_overview_report"`

### 2. `conflictTarget` (Array<String>)
- **Mô tả:** Danh sách các cột đóng vai trò là khóa chính hoặc tổ hợp phím duy nhất để xác định xung đột khi thực hiện lệnh `UPSERT` (Insert on Conflict Update).
- **Lưu ý:** Hệ thống sẽ tự động thêm trường `user_id` vào danh sách này trong quá trình thực thi.
- **Ví dụ:** `conflictTarget: ["account_id", "date_start", "date_stop", "id"]`

### 3. `batchSize` (Number)
- **Mô tả:** Số lượng bản ghi tối đa được xử lý trong mỗi lần ghi vào cơ sở dữ liệu (chunking). Tăng số này có thể cải thiện tốc độ nhưng tiêu tốn nhiều bộ nhớ hơn.
- **Mặc định:** `500` bản ghi nếu không được khai báo.
- **Ví dụ:** `batchSize: 1000`

## Các thuộc tính lọc dữ liệu (Filtering)

Hệ thống cung cấp nhiều cơ chế để loại bỏ các dòng dữ liệu "rác" hoặc không mong muốn trước khi ghi vào DB.

### 4. `ignore_filter_metrics` (Boolean)
- **Mô tả:** Nếu được set là `true`, hệ thống sẽ **bỏ qua** cơ chế lọc mặc định (loại bỏ các dòng mà tất cả các cột metrics đều bằng 0 hoặc null).
- **Trường hợp sử dụng:** Dùng cho các bảng không phải là báo cáo hiệu suất, nơi mà các giá trị bằng 0 vẫn có ý nghĩa (ví dụ: Danh sách khách hàng, Hội thoại, bài viết).
- **Ví dụ:** `ignore_filter_metrics: true`

### 5. `filterZeroMetrics` (Array<String>)
- **Mô tả:** Danh sách các cột cụ thể dùng để kiểm tra giá trị. Nếu **tất cả** các cột được liệt kê trong mảng này đều bằng 0 hoặc null, dòng dữ liệu đó sẽ bị loại bỏ.
- **Ưu tiên:** Nếu thuộc tính này tồn tại, nó sẽ **ghi đè** lên cơ chế lọc metric mặc định.
- **Ví dụ:** `filterZeroMetrics: ["cost", "orders"]` (Dòng sẽ bị xóa nếu cả cost và orders đều là 0).

### 6. `filter_spend` (Boolean)
- **Mô tả:** Một bộ lọc nhanh cho trường `spend`. Nếu `true`, dòng dữ liệu sẽ bị xóa nếu trường `spend` không tồn tại, bằng null hoặc nhỏ hơn 0.
- **Ví dụ:** `filter_spend: true`

### 7. `filterNullMetrics` (Array<String>)
- **Mô tả:** Danh sách các cột bắt buộc phải có giá trị. Nếu bất kỳ cột nào trong danh sách này bị `null` hoặc `undefined`, dòng dữ liệu sẽ bị loại bỏ.
- **Ví dụ:** `filterNullMetrics: ["province_id"]`

## Cơ chế lọc Metrics mặc định

Nếu không có `ignore_filter_metrics` và `filterZeroMetrics`, hệ thống sẽ tự động xác định các cột thuộc kiểu số (`FLOAT`, `INTEGER`, `DECIMAL`) có trong dữ liệu:
- Nếu tìm thấy các cột số, hệ thống sẽ kiểm tra xem dòng đó có ít nhất một giá trị khác 0 hay không.
- Nếu tất cả các cột số đều bằng 0 hoặc null, dòng đó được coi là "rác" và bị bỏ qua.
