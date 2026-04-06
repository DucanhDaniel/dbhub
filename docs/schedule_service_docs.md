# Documentation: Schedule Service (schedule.service.js)

## 1. Tổng quan
`scheduleService` là thành phần cốt lõi trong module scheduling, chịu trách nhiệm quản lý vòng đời của các lịch chạy tự động (Schedule). Service này kết hợp giữa **Prisma (PostgreSQL)** để lưu trữ cấu hình và **BullMQ (Redis)** để thực thi việc lập lịch (job scheduling).

## 2. Các chức năng chính

### 2.1. `createSchedule(userId, data)`
Tạo một lịch chạy tự động mới cho người dùng.

*   **Đầu vào**: `userId`, `data` (bao gồm `name`, `cronExpression`, `timezone`, `taskData`).
*   **Các bước xử lý**:
    1.  **Validate**: Kiểm tra `taskData` phải chứa `taskType`.
    2.  **Lưu Database**: Tạo record trong bảng `taskSchedule` qua Prisma. Mặc định timezone là `Asia/Ho_Chi_Minh` nếu không cung cấp.
    3.  **Đăng ký Queue**: Gọi hàm nội bộ `_addJobToQueue` để đẩy job vào BullMQ.
*   **Luồng hoạt động**:
```mermaid
sequenceDiagram
    participant User
    participant Service
    participant DB (Prisma)
    participant Redis (BullMQ)

    User->>Service: createSchedule(data)
    Service->>Service: Validate taskData
    Service->>DB (Prisma): create(schedule)
    DB (Prisma)-->>Service: schedule object
    Service->>Service: _addJobToQueue(schedule)
    Service->>Redis (BullMQ): taskQueue.add(repeat config)
    Service-->>User: return schedule
```

---

### 2.2. `updateSchedule(userId, scheduleId, updateData)`
Cập nhật thông tin hoặc trạng thái (Bật/Tắt) của một lịch đang tồn tại.

*   **Tính chất quan trọng**: Khi cập nhật `cronExpression` hoặc `timezone`, chúng ta phải xóa Job cũ trong BullMQ trước khi ghi đè dữ liệu mới vào DB.
*   **Các bước xử lý**:
    1.  Tìm thông tin lịch cũ (`oldSchedule`) từ DB.
    2.  Nếu lịch đang hoạt động (`isActive = true`), tiến hành xóa Job cũ trong BullMQ bằng cấu hình cũ.
    3.  Cập nhật dữ liệu mới vào database.
    4.  Nếu lịch mới là active, đăng ký Job mới vào BullMQ với cấu hình mới.

---

### 2.3. `deleteSchedule(userId, scheduleId)`
Xóa hoàn toàn một lịch khỏi hệ thống.

*   **Thứ tự ưu tiên**: Phải xóa job trong BullMQ **trước** khi xóa record trong DB vì cần thông tin cron cũ để định danh job trong Redis.
*   **Các bước xử lý**:
    1.  Lấy thông tin lịch từ DB.
    2.  Xóa Job trong BullMQ qua `_removeJobFromQueue`.
    3.  Xóa bản ghi trong database.

---

### 2.4. `getUserSchedules(userId)`
Truy vấn danh sách tất cả các lịch chạy của một người dùng, sắp xếp theo thời gian tạo mới nhất.

---

## 3. Các hàm nội bộ (Helpers)

### 3.1. `_addJobToQueue(schedule)`
Đăng ký một **Repeatable Job** vào Redis.
*   **Job Name**: Định dạng `sched:${schedule.id}`.
*   **Repeat Config**:
    *   `pattern`: Cron expression (ví dụ: `0 9 * * *`).
    *   `tz`: Timezone.
*   **Retention**: Giữ lại 50 job hoàn thành và 100 job thất bại để theo dõi.

### 3.2. `_removeJobFromQueue(schedule)`
Gỡ bỏ lịch chạy khỏi hệ thống scheduler của BullMQ.
*   Sử dụng `taskQueue.removeJobScheduler` với định danh bao gồm `jobName` và cấu hình repeat chính xác (phải khớp hoàn toàn với cấu hình lúc tạo mới xóa được).

## 4. Logic xử lý thời gian chạy (Runtime Logic)

Khi đến giờ chạy (Trigger), hệ thống thực hiện tính toán khoảng thời gian (`startDate` -> `endDate`) để gửi cho Task Processor. Logic này nằm trong `scheduleTrigger.js`.

### 4.1. Cơ chế "Con trỏ" (Cursor)
Hệ thống sử dụng trường `startDate` bên trong `taskData.params` làm **con trỏ** để đánh dấu mốc thời gian đã xử lý thành công.
*   Nếu `startDate` chưa tồn tại trong DB, hệ thống mặc định lấy ngày hôm qua (`yesterday`).
*   Nếu con trỏ đang ở tương lai so với ngày hiện tại, hệ thống sẽ bỏ qua lượt chạy đó.

### 4.2. Phân loại logic tính toán
Tùy vào loại Template mà `startDate` và `endDate` được tính khác nhau:

| Loại Template | Logic Start Date | Logic End Date | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Daily / Full Data** | `Min(Cursor, Today - 7 ngày)` | `Today` | Luôn cover ít nhất 7 ngày gần nhất để tránh sót data. |
| **Các loại khác** | `Cursor` từ DB | `Yesterday` | Chạy bù từ mốc cũ đến hết ngày hôm qua. |

### 4.3. Cập nhật con trỏ
Sau khi task được khởi tạo và gửi đi thực thi thành công (`executeTaskSchedule`), hệ thống sẽ **cập nhật con trỏ trong DB lên ngày hôm nay (`today`)**.
*   Việc này đảm bảo ở lần chạy tiếp theo (ví dụ: ngày mai), con trỏ sẽ bắt đầu từ mốc của ngày hôm nay.

## 5. Đặc điểm kỹ thuật cần lưu ý

1.  **Tính nhất quán (Consistency)**: Luôn đảm bảo BullMQ và Database đồng bộ. Đây là lý do tại sao hàm `updateSchedule` và `deleteSchedule` cần thực hiện các thao tác với Queue một cách cẩn trọng.
2.  **Định danh Job**: Việc sử dụng prefix `sched:` giúp các Worker nhận diện đây là một job kích hoạt lịch, phân biệt với các task xử lý dữ liệu thông thường.
3.  **Active/Inactive Status**: Trạng thái `isActive` trong database kiểm soát việc job có được đẩy vào Redis hay không. Khi `isActive` là `false`, không có job nào tồn tại trong Redis cho lịch đó.
