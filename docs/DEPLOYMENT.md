# Tài liệu Triển Khai Hệ Thống dbhub

Tài liệu này hướng dẫn cách triển khai hệ thống dbhub sử dụng Git,Docker và Docker Compose.

## 1. Yêu cầu hệ thống

*   **Docker Engine**: Phiên bản 20.10 trở lên.
*   **Docker Compose**: Phiên bản 2.0 trở lên.
*   **Git**: Để clone source code.
*   **Cấu hình máy chủ**: Tối thiểu 2GB RAM (khuyến nghị 4GB) để chạy đầy đủ các services. Nếu host superset cần tối thiểu 8GB RAM (khuyến nghị 16GB).

## 2. Cấu trúc hệ thống

Hệ thống bao gồm các dịch vụ sau:

*   **opendb_all_modules_api**: Backend API chính.
*   **watchdog**: Service chạy nền tự động kiểm tra và sửa đổi các tác vụ định kỳ.
*   **postgres**: Cơ sở dữ liệu PostgreSQL 16.
*   **redis**: Redis cache và message queue.
*   **facebook_batch_request_server**: Service phụ trợ xử lý batch request Facebook.
*   **redis-insight**: Giao diện quản lý Redis.
*   **frontend**: Giao diện người dùng.
*   **autoheal**: Tự động khởi động lại các container không khỏe mạnh.

## 3. Các bước triển khai

### Bước 1: Clone mã nguồn
```bash
git clone <repository_url>
cd opendb_selfhost_modules
```

### Bước 2: Cấu hình biến môi trường
Tạo file `.env` với nội dung tương tự dưới đây.

```env
# --- Security ---
ACCESS_TOKEN_SECRET=your_secure_access_token_secret
ACCESS_TOKEN_EXPIRATION=15m
REFRESH_TOKEN_EXPIRATION_DAYS=7

# --- Database & Redis ---
# Sử dụng tên service trong docker-compose làm host
# Có thể thay thế service PostgreSQL bằng một database URL có sẵn
DATABASE_URL="postgresql://postgres:opendb_123@postgres:5432/opendb"
BATCH_SERVER_URL="http://facebook_batch_request_server:8010"

# --- Credentials ---
POSTGRES_USER=postgres
POSTGRES_PASSWORD=opendb_123
POSTGRES_DB=opendb
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=redis_secret_pass_123

# --- Email / SMTP ---
SMTP_API_KEY=your_smtp_key
# ... các cấu hình SMTP khác
```

### Bước 3: Khởi động hệ thống
Tại thư mục gốc của dự án, chạy lệnh:

```bash
docker-compose up -d --build
```

### Bước 4: Kiểm tra trạng thái
Kiểm tra xem các container đã chạy chưa:

```bash
docker-compose ps
```

Xem logs của backend API nếu cần debug:

```bash
docker-compose logs -f opendb_all_modules_api
```

## 4. Truy cập hệ thống

Sau khi khởi động thành công, các dịch vụ sẽ khả dụng tại:

| Dịch vụ | URL / Port (Host) | Ghi chú |
| :--- | :--- | :--- |
| **Backend API** | `http://localhost:3001` | Mapped từ port 3000 container |
| **Frontend** | `http://localhost:3000` | Giao diện chính |
| **Redis Insight** | `http://localhost:5540` | GUI quản lý Redis |
| **PostgreSQL** | `localhost:5433` | Mapped từ port 5432 container |


## 5. Quản lý Database

Hệ thống sử dụng Prisma ORM. Khi container `opendb_all_modules_api` khởi động, nó sẽ tự động chạy lệnh `npx prisma migrate deploy` (cấu hình trong `docker-entrypoint.sh`) để cập nhật cấu trúc database.

Chạy migration thủ công:
```bash
docker exec -it opendb_all_modules_api npx prisma migrate deploy
```

## 6. Cập nhật hệ thống

Để cập nhật code mới nhất:

1.  Pull code từ git: `git pull`
2.  Rebuild và khởi động lại container:
    ```
    docker-compose up -d --build
    ```
    
## 7. Triển khai superset

Hệ thống sử dụng superset để trực quan hóa dữ liệu. 

1. Clone repo superset:

```
git clone https://github.com/apache/superset.git
```

2. Chạy dịch vụ superset:
```bash
cd superset
docker-compose up -d --build
```