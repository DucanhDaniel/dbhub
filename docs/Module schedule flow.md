# Luồng hoạt động Module Schedule

## Tổng quan

Module Schedule cho phép người dùng tạo lịch chạy tự động cho các task (Facebook Ads, TikTok, POS, v.v.) theo cron expression. Hệ thống sử dụng **BullMQ** (Redis) để quản lý job scheduling và có cơ chế **Watchdog** để đảm bảo đồng bộ giữa Database và Redis.

---

## Kiến trúc tổng quan

```
┌─────────────┐
│   User API  │  (Tạo/Sửa/Xóa lịch)
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────┐
│  schedule.service.js                     │
│  - createSchedule()                      │
│  - updateSchedule()                      │
│  - deleteSchedule()                      │
│  - getUserSchedules()                    │
└──────┬───────────────────────────────────┘
       │
       ├────────────────┬─────────────────┐
       ▼                ▼                 ▼
┌─────────────┐  ┌─────────────┐  ┌──────────────┐
│  Database   │  │  BullMQ     │  │  Watchdog    │
│  (Prisma)   │  │  (Redis)    │  │  (Sync Loop) │
└─────────────┘  └──────┬──────┘  └──────┬───────┘
                        │                 │
                        │    ┌────────────┘
                        ▼    ▼
                 ┌──────────────────┐
                 │  scheduleTrigger │
                 │  (Xử lý khi đến  │
                 │   giờ chạy)      │
                 └────────┬─────────┘
                          │
                          ▼
                 ┌──────────────────┐
                 │  taskService     │
                 │  - initiateTask  │
                 │  - executeTask   │
                 └──────────────────┘
```

---

## Các thành phần chính

### 1. Database Schema (Prisma)

**Model**: `taskSchedule`

```prisma
model TaskSchedule {
  id              String   @id @default(uuid())
  userId          String
  name            String
  cronExpression  String      // Ví dụ: "0 9 * * *" (9h sáng mỗi ngày)
  timezone        String      // Ví dụ: "Asia/Ho_Chi_Minh"
  taskData        Json        // Chứa params của task (templateName, accounts, fields...)
  isActive        Boolean     @default(true)
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  @@map("task_schedules")
}
```

**Mục đích**: Lưu trữ cấu hình lịch, là **source of truth** cho Watchdog.

---

### 2. Schedule Service

**File**: [src/services/schedule/schedule.service.js](src/services/schedule/schedule.service.js)

#### A. `createSchedule(userId, data)`

**Chức năng**: Tạo lịch chạy tự động mới.

**Flow**:
```
1. Validate dữ liệu (taskData phải có taskType)
   ↓
2. Lưu vào Database (Prisma)
   ↓
3. Đăng ký Job vào BullMQ với repeat config
   ↓
4. Return schedule object
```

**Code logic**:
```javascript
// 1. Validate
if (!taskData || !taskData.taskType) {
  throw new Error("Dữ liệu taskData không hợp lệ.");
}

// 2. Lưu DB
const schedule = await prisma.taskSchedule.create({
  data: { userId, name, cronExpression, timezone, taskData }
});

// 3. Đăng ký BullMQ
await taskQueue.add(
  `sched:${schedule.id}`,  // Job name format
  { scheduleId: schedule.id, userId: schedule.userId },
  {
    repeat: {
      pattern: schedule.cronExpression,
      tz: schedule.timezone
    }
  }
);
```

---

#### B. `updateSchedule(userId, scheduleId, updateData)`

**Chức năng**: Cập nhật lịch (thay đổi cron, timezone, taskData, hoặc bật/tắt lịch).

**Flow**:
```
1. Tìm lịch CŨ trong DB
   ↓
2. XÓA Job cũ trong BullMQ (nếu isActive = true)
   ↓
3. CẬP NHẬT thông tin mới vào DB
   ↓
4. ĐĂNG KÝ lại Job mới vào BullMQ (nếu isActive = true)
   ↓
5. Return schedule mới
```

**Lý do phải xóa Job cũ trước**:
- BullMQ xác định Job dựa trên `jobName` + `repeat config` (pattern + tz).
- Nếu cron hoặc timezone thay đổi mà không xóa, sẽ tạo duplicate jobs.

**Code logic**:
```javascript
// 1. Lấy lịch cũ
const oldSchedule = await prisma.taskSchedule.findFirst({
  where: { id: scheduleId, userId: userId }
});

// 2. Xóa job cũ (QUAN TRỌNG: Dùng config CŨ để xóa)
if (oldSchedule.isActive) {
  await taskQueue.removeJobScheduler(
    `sched:${scheduleId}`,
    {
      pattern: oldSchedule.cronExpression,  // ← Dùng cron CŨ
      tz: oldSchedule.timezone
    }
  );
}

// 3. Update DB
const newSchedule = await prisma.taskSchedule.update({
  where: { id: scheduleId },
  data: { ...updateData }
});

// 4. Đăng ký lại (nếu active)
if (newSchedule.isActive) {
  await taskQueue.add(...);
}
```

---

#### C. `deleteSchedule(userId, scheduleId)`

**Chức năng**: Xóa lịch hoàn toàn.

**Flow**:
```
1. Tìm lịch trong DB (để lấy cron config)
   ↓
2. XÓA Job trong BullMQ trước
   ↓
3. XÓA record trong Database sau
   ↓
4. Return success
```

**Tại sao phải xóa BullMQ trước DB?**
- Vì cần thông tin `cronExpression` và `timezone` từ DB để xóa đúng Job trong Redis.
- Nếu xóa DB trước, sẽ mất thông tin cần thiết.

---

### 3. Scheduler Watchdog (Bảo vệ đồng bộ)

**File**: [src/core/schedulerWatchdog.js](src/core/schedulerWatchdog.js)

**Mục đích**: Đảm bảo dữ liệu trong **Redis (BullMQ)** luôn khớp với **Database (Source of Truth)**.

#### Tại sao cần Watchdog?

**Vấn đề có thể xảy ra**:
- Redis bị restart → Mất hết repeatable jobs
- Database được update trực tiếp (bypass service layer)
- Lỗi network khi đăng ký job
- Config drift (cron/timezone không khớp)

**Giải pháp**: Chạy 1 vòng lặp định kỳ (mỗi 2 phút) để:
1. Lấy danh sách lịch **active** từ Database
2. Lấy danh sách job **repeatable** từ Redis
3. So sánh và sửa chữa:
   - **Xóa** job thừa (có trong Redis nhưng không có trong DB)
   - **Xóa** job legacy (không đúng format `sched:xxx`)
   - **Xóa** job lệch config (cron/timezone không khớp)
   - **Thêm** job thiếu (có trong DB nhưng không có trong Redis)

#### Flow chi tiết

```javascript
async function syncSchedulesLogic() {
  // 1. Lấy Source of Truth từ DB
  const dbSchedules = await prisma.taskSchedule.findMany({
    where: { isActive: true }
  });

  const dbScheduleMap = new Map(
    dbSchedules.map(s => [`sched:${s.id}`, s])
  );

  // 2. Lấy danh sách job từ Redis
  const redisJobs = await taskQueue.getRepeatableJobs();

  // 3. Duyệt từng job trong Redis
  for (const job of redisJobs) {
    const jobName = job.name;

    // CHECK 1: Tên job phải đúng format
    if (!jobName || !jobName.startsWith("sched:")) {
      logger.warn(`Xóa legacy: ${jobName}`);
      await taskQueue.removeRepeatableByKey(job.key);
      continue;
    }

    // CHECK 2: Job phải tồn tại trong DB
    const dbSchedule = dbScheduleMap.get(jobName);
    if (!dbSchedule) {
      logger.warn(`Xóa job thừa: ${jobName}`);
      await taskQueue.removeRepeatableByKey(job.key);
      continue;
    }

    // CHECK 3: Config phải khớp (cron + timezone)
    if (job.pattern !== dbSchedule.cronExpression ||
        job.tz !== dbSchedule.timezone) {
      logger.warn(`Lệch cấu hình: ${jobName}`);
      await taskQueue.removeRepeatableByKey(job.key);
      continue;
    }

    // ✅ Job hợp lệ - Đánh dấu đã check
    dbScheduleMap.delete(jobName);
  }

  // 4. Thêm các job còn thiếu
  for (const [jobName, schedule] of dbScheduleMap) {
    logger.info(`Khôi phục/Tạo mới: ${jobName}`);
    await taskQueue.add(
      jobName,
      { scheduleId: schedule.id, userId: schedule.userId },
      {
        repeat: {
          pattern: schedule.cronExpression,
          tz: schedule.timezone
        }
      }
    );
  }
}
```

#### Khởi động Watchdog

**File**: [src/schedule-entry.js](src/schedule-entry.js)

```javascript
// Đây là 1 process riêng biệt (chạy độc lập)
const startWatchdog = async () => {
  await prisma.$connect();
  await taskQueue.waitUntilReady();

  // Chạy vòng lặp đệ quy với setTimeout
  runSchedulerWatchdog();
};

// Trong schedulerWatchdog.js
export const runSchedulerWatchdog = () => {
  const loop = async () => {
    try {
      await syncSchedulesLogic();
    } catch (error) {
      logger.error(`Watchdog Error: ${error.message}`);
    } finally {
      // Đợi 2 phút rồi chạy lại
      setTimeout(loop, 2 * 60 * 1000);
    }
  };

  // Chạy lần đầu sau 5 giây (để hệ thống ổn định)
  setTimeout(loop, 5000);
};
```

**Deployment**: Process này chạy riêng biệt, có thể deploy bằng:
```bash
node src/schedule-entry.js
```

---

### 4. Schedule Trigger (Xử lý khi đến giờ chạy)

**File**: [src/core/scheduleTrigger.js](src/core/scheduleTrigger.js)

**Chức năng**: Được BullMQ Worker gọi khi đến giờ chạy theo cron expression.

#### Flow chi tiết

```
1. Nhận job từ BullMQ (scheduleId, userId)
   ↓
2. Lấy thông tin lịch mới nhất từ DB
   ↓
3. Kiểm tra isActive (nếu false → skip)
   ↓
4. Tính toán thời gian chạy (startDate → endDate)
   ↓
5. Tạo Task mới (initiateTask)
   ↓
6. Thực thi Task (executeTask)
   ↓
7. CẬP NHẬT "con trỏ" trong DB (startDate cho lần chạy sau)
   ↓
8. Return success
```

#### Logic tính toán thời gian (Catch-up mechanism)

**Mục tiêu**: Luôn chạy để bắt kịp dữ liệu đến "Hôm qua".

```javascript
// A. Xác định ĐÍCH (Target): Luôn là "Hôm qua"
const yesterday = subDays(new Date(), 1);
const yesterdayStr = format(yesterday, 'yyyy-MM-dd');

// B. Xác định ĐIỂM XUẤT PHÁT (Source): Lấy từ DB
// Nếu DB chưa có startDate → Mặc định là "Hôm qua"
let runStartDateStr = currentParams.startDate || yesterdayStr;

// C. Xác định ĐIỂM KẾT THÚC: Luôn là "Hôm qua"
let runEndDateStr = yesterdayStr;

// D. Kiểm tra điều kiện chạy
if (isAfter(parseISO(runStartDateStr), yesterday)) {
  // Đã chạy xong hết rồi → Skip
  logger.info(`Dữ liệu đã được cập nhật. Chưa có dữ liệu mới.`);
  return;
}

// E. Logic đặc biệt cho Daily templates (lùi lại 7 ngày)
if (currentParams.templateName?.includes("Daily")) {
  const currentStartDate = parseISO(runStartDateStr);
  const newStartDate = subDays(currentStartDate, 7);
  runStartDateStr = format(newStartDate, 'yyyy-MM-dd');
}
```

**Ví dụ Catch-up**:
- **Tình huống**: Lịch được tạo ngày 2024-01-10, set cron `0 9 * * *` (9h sáng hàng ngày).
- **Lần chạy đầu tiên** (2024-01-11 9:00 AM):
  - `startDate` = 2024-01-10 (từ DB, chưa có thì = yesterday)
  - `endDate` = 2024-01-10 (yesterday)
  - → Chạy data ngày 2024-01-10
- **Sau khi chạy xong**, DB được update:
  - `startDate` = 2024-01-11 (yesterday + 1 day)
- **Lần chạy thứ 2** (2024-01-12 9:00 AM):
  - `startDate` = 2024-01-11 (từ DB)
  - `endDate` = 2024-01-11 (yesterday)
  - → Chạy data ngày 2024-01-11

**Nếu server down vài ngày?**
- Giả sử server down từ 2024-01-12 → 2024-01-15.
- Khi server bật lại (2024-01-16 9:00 AM):
  - `startDate` = 2024-01-11 (lần chạy cuối trong DB)
  - `endDate` = 2024-01-15 (yesterday)
  - → **Chạy 1 lần** để bù data từ 2024-01-11 đến 2024-01-15
  - → Lần chạy tiếp theo sẽ từ 2024-01-16

#### Code đầy đủ

```javascript
export const processScheduleTrigger = async (job) => {
  const { scheduleId, userId } = job.data;

  try {
    // 1. Lấy thông tin lịch
    const schedule = await prisma.taskSchedule.findUnique({
      where: { id: scheduleId }
    });

    if (!schedule || !schedule.isActive) {
      return; // Skip nếu đã bị disable
    }

    const currentParams = schedule.taskData.params || {};

    // 2. Tính toán thời gian (đã mô tả ở trên)
    const yesterday = subDays(new Date(), 1);
    const yesterdayStr = format(yesterday, 'yyyy-MM-dd');
    let runStartDateStr = currentParams.startDate || yesterdayStr;
    let runEndDateStr = yesterdayStr;

    // 3. Kiểm tra điều kiện
    if (isAfter(parseISO(runStartDateStr), yesterday)) {
      logger.info(`Dữ liệu đã được cập nhật. Skip.`);
      return;
    }

    // 4. Logic đặc biệt cho Daily templates
    if (currentParams.templateName?.includes("Daily") ||
        currentParams.templateName === "Báo cáo đơn hàng chi tiết (Full Data)") {
      const currentStartDate = parseISO(runStartDateStr);
      const newStartDate = subDays(currentStartDate, 7);
      runStartDateStr = format(newStartDate, 'yyyy-MM-dd');
    }

    logger.info(`Kích hoạt chạy từ ${runStartDateStr} đến ${runEndDateStr}`);

    // 5. Tạo Task Data (ghi đè ngày tháng)
    const runtimeTaskData = {
      ...schedule.taskData,
      params: {
        ...currentParams,
        startDate: runStartDateStr,
        endDate: runEndDateStr,
      },
      runType: "SCHEDULED",
      description: `[Auto] ${schedule.name} (${runStartDateStr} -> ${runEndDateStr})`,
      scheduleId: schedule.id
    };

    // 6. Khởi tạo & Thực thi Task
    const newTask = await taskService.initiateTask(userId, runtimeTaskData);

    if (newTask && newTask.taskId) {
      await taskService.executeTaskSchedule(userId, newTask);

      // 7. CẬP NHẬT "CON TRỎ" cho lần sau
      const nextStartDateObj = addDays(parseISO(runEndDateStr), 1);
      const nextStartDateStr = format(nextStartDateObj, 'yyyy-MM-dd');

      const newTaskData = {
        ...schedule.taskData,
        params: {
          ...currentParams,
          startDate: nextStartDateStr // ← Con trỏ mới
        }
      };

      await prisma.taskSchedule.update({
        where: { id: scheduleId },
        data: { taskData: newTaskData }
      });

      logger.info(`Đã cập nhật lịch: Lần tới sẽ chạy từ ${nextStartDateStr}`);
    }

  } catch (error) {
    logger.error(`Lỗi kích hoạt schedule ${scheduleId}: ${error.message}`);
  }
};
```

---

### 5. Task Processor Integration

**File**: [src/core/taskProcessor.js](src/core/taskProcessor.js)

**Chức năng**: BullMQ Worker chính, routing các loại job.

```javascript
export const processJobWorker = async (job) => {
  const jobName = job.name;

  // Route đến Schedule Trigger
  if (jobName.startsWith('sched:')) {
    return processScheduleTrigger(job);
  }

  // Route đến các processor khác (Facebook, TikTok, etc.)
  const { task, userId, accessToken } = job.data;

  if (task.taskType.startsWith("FACEBOOK_")) {
    return processFacebookJob(...);
  }
  // ... other modules
};
```

---

## Quy trình hoàn chỉnh (End-to-End)

### Scenario: User tạo lịch chạy hàng ngày lúc 9h sáng

#### Bước 1: User gọi API tạo lịch

**Request**:
```http
POST /api/schedules
Authorization: Bearer <token>

{
  "name": "Daily Facebook Ads Report",
  "cronExpression": "0 9 * * *",
  "timezone": "Asia/Ho_Chi_Minh",
  "taskData": {
    "taskType": "FACEBOOK_REPORT",
    "params": {
      "templateName": "Campaign Performance",
      "startDate": "2024-01-01",
      "accounts": ["123", "456"],
      "selectedFields": ["spend", "impressions", "clicks"]
    }
  }
}
```

**Flow**:
```
API Controller → scheduleService.createSchedule()
                 ↓
                 1. Validate taskData
                 2. Lưu vào Database
                 3. Đăng ký job vào BullMQ với repeat config
                 ↓
                 Return schedule object
```

#### Bước 2: Watchdog đảm bảo đồng bộ

Sau 5 giây (lần chạy đầu tiên của Watchdog):
```
1. Lấy danh sách lịch active từ DB (bao gồm lịch vừa tạo)
2. Lấy danh sách job từ Redis
3. So sánh:
   - Job vừa tạo đã có trong Redis? ✅
   - Config có khớp? ✅
4. Không cần sửa gì
```

Sau đó, Watchdog chạy lại mỗi 2 phút để kiểm tra liên tục.

#### Bước 3: Đến giờ chạy (9:00 AM ngày hôm sau)

BullMQ kích hoạt job `sched:<scheduleId>`:
```
BullMQ Worker (taskProcessor.js)
    ↓
processScheduleTrigger()
    ↓
1. Lấy schedule từ DB (check isActive)
2. Tính toán thời gian:
   - startDate = 2024-01-01 (từ DB)
   - endDate = 2024-01-01 (yesterday)
3. Tạo Task với runtimeTaskData (ghi đè dates)
4. Thực thi Task:
   - Route đến processFacebookJob()
   - Fetch data từ Facebook API
   - Transform data
   - Write vào Database
5. Update con trỏ trong schedule.taskData:
   - startDate = 2024-01-02 (cho lần chạy sau)
6. Log success
```

#### Bước 4: Lần chạy tiếp theo (9:00 AM ngày thứ 3)

Quá trình tương tự, nhưng:
- `startDate` = 2024-01-02 (từ DB, đã update lần trước)
- `endDate` = 2024-01-02 (yesterday)
- Sau khi chạy xong, update `startDate` = 2024-01-03

---

## Xử lý các tình huống đặc biệt

### 1. User sửa cron expression

**Request**:
```http
PUT /api/schedules/:id
{
  "cronExpression": "0 10 * * *",  // Đổi từ 9h → 10h
  "isActive": true
}
```

**Flow trong `updateSchedule()`**:
```
1. Lấy oldSchedule từ DB (cron = "0 9 * * *")
2. XÓA job cũ trong Redis:
   - jobName = "sched:xxx"
   - pattern = "0 9 * * *"  ← Dùng cron CŨ
3. UPDATE DB với cron mới
4. ĐĂNG KÝ job mới vào Redis:
   - jobName = "sched:xxx"
   - pattern = "0 10 * * *"  ← Dùng cron MỚI
```

**Nếu không xóa job cũ trước?**
- Sẽ có 2 jobs trong Redis: 1 job chạy lúc 9h, 1 job chạy lúc 10h
- → Duplicate execution ❌

### 2. Redis bị restart (mất hết repeatable jobs)

**Tình huống**: Server Redis down → restart → Tất cả repeatable jobs bị mất.

**Watchdog tự động khôi phục**:
```
Lần chạy tiếp theo (sau 2 phút):
1. Lấy danh sách lịch active từ DB: [schedule1, schedule2, ...]
2. Lấy danh sách job từ Redis: [] (rỗng vì vừa restart)
3. So sánh:
   - Tất cả lịch trong DB đều THIẾU trong Redis
4. Watchdog tự động đăng ký lại tất cả jobs vào Redis
   ✅ Hệ thống phục hồi hoàn toàn
```

### 3. User tắt lịch (isActive = false)

**Request**:
```http
PUT /api/schedules/:id
{
  "isActive": false
}
```

**Flow**:
```
1. Lấy oldSchedule (isActive = true)
2. XÓA job trong Redis (vì old isActive = true)
3. UPDATE DB với isActive = false
4. KHÔNG đăng ký lại job (vì new isActive = false)
```

**Watchdog check lần sau**:
```
1. Lấy lịch từ DB: WHERE isActive = true (không có lịch này)
2. Lấy job từ Redis: (không có job này vì đã xóa)
3. ✅ Không có xung đột
```

### 4. Server down vài ngày

**Tình huống**: Server down từ 2024-01-10 → 2024-01-15.

**Khi server bật lại (2024-01-16 9:00 AM)**:
```
processScheduleTrigger() được gọi:
1. Lấy schedule từ DB:
   - params.startDate = "2024-01-09" (lần chạy cuối)
2. Tính toán:
   - yesterday = 2024-01-15
   - runStartDate = 2024-01-09
   - runEndDate = 2024-01-15
3. Kiểm tra: 2024-01-09 < 2024-01-15 → OK, cần chạy
4. Tạo task với range [2024-01-09, 2024-01-15]
5. Fetch data (processor sẽ fetch data cho 7 ngày)
6. Update con trỏ: startDate = 2024-01-16
```

**Kết quả**: Catch-up thành công, không bị mất dữ liệu ✅

---

## API Endpoints

### 1. Tạo lịch
```
POST /api/schedules
Body: { name, cronExpression, timezone, taskData }
Response: { id, userId, name, cronExpression, ... }
```

### 2. Lấy danh sách lịch
```
GET /api/schedules
Response: [{ id, name, cronExpression, isActive, ... }, ...]
```

### 3. Cập nhật lịch
```
PUT /api/schedules/:id
Body: { name?, cronExpression?, timezone?, taskData?, isActive? }
Response: { id, userId, name, ... }
```

### 4. Xóa lịch
```
DELETE /api/schedules/:id
Response: { success: true, id: "xxx" }
```

---

## Environment Variables

```env
# Redis configuration (cho BullMQ)
REDIS_HOST=localhost
REDIS_PORT=6379

# Database
DATABASE_URL=postgresql://...

# Timezone mặc định
DEFAULT_TIMEZONE=Asia/Ho_Chi_Minh
```

---

## Deployment

### 1. Main API Server
```bash
npm run start
# Hoặc
node src/index.js
```

### 2. Watchdog Process (Riêng biệt)
```bash
node src/schedule-entry.js
```

**Lưu ý**: Watchdog nên chạy trên 1 process riêng để đảm bảo:
- Không bị ảnh hưởng khi API server restart
- Có thể scale độc lập
- Dễ monitor và debug

### 3. BullMQ Worker
```bash
npm run worker
# Hoặc
node src/worker.js
```

---

## Monitoring & Debugging

### 1. Kiểm tra lịch trong Database
```sql
SELECT id, name, cronExpression, timezone, isActive,
       taskData->>'params' as params
FROM task_schedules
WHERE userId = 'xxx'
ORDER BY createdAt DESC;
```

### 2. Kiểm tra jobs trong Redis
```javascript
const redisJobs = await taskQueue.getRepeatableJobs();
console.log(redisJobs);
// Output: [{ key, name, pattern, tz, ... }, ...]
```

### 3. Logs quan trọng
```
[Schedule] User xxx đã tạo lịch xxx (0 9 * * *)
[Schedule xxx] 🟢 Kích hoạt chạy từ 2024-01-01 đến 2024-01-01
[Schedule xxx] ✅ Đã cập nhật lịch: Lần tới sẽ chạy từ 2024-01-02
[Watchdog] 🗑️ Xóa job thừa: sched:xxx
[Watchdog] ❤️‍🩹 Khôi phục/Tạo mới: sched:xxx
```

### 4. Kiểm tra Watchdog có đang chạy không
```bash
ps aux | grep schedule-entry
# Hoặc check logs
tail -f logs/schedule.log | grep Watchdog
```

---

## 6. Thu thập Log & Thống kê (Logs & Monitoring)

Để quản lý trạng thái và xem lại lịch sử chạy của các task, hệ thống sử dụng hai bảng chính trong Database: `TaskLog` và `TaskMetric`.

### 1. TaskMetric (Thống kê lần chạy)
Mỗi khi một task được kích hoạt (cả Manual và Scheduled), một bản ghi trong bảng `TaskMetric` sẽ được tạo ra để theo dõi:
- **Status**: QUEUED, RUNNING, COMPLETED, FAILED, CANCELLED.
- **Duration**: Thời gian thực thi tính bằng ms.
- **Rows Written**: Số dòng dữ liệu mới đã được ghi vào DB.
- **Input Params**: Lưu lại toàn bộ tham số đầu vào tại thời điểm chạy.

### 2. TaskLog (Nhật ký chi tiết)
Trong quá trình `taskProcessor` thực thi, instance `task_logger` sẽ thu thập các bản tin log (INFO, WARN, ERROR) và lưu vào bảng `TaskLog`.
- Các log này được gán với `taskId`.
- Hỗ trợ xem log real-time trên UI (thông qua user settings `TASK_MANAGER_CURRENT_TASK`).
- Toàn bộ log sẽ được trích xuất để gửi email báo cáo sau khi task kết thúc.

### 3. Quy trình cập nhật trong Task Processor
Khi một job kết thúc (thành công hoặc lỗi), `taskProcessor.js` thực hiện các bước:
1. Ghi log cuối cùng vào `TaskLog`.
2. Đóng `task_logger` (flush dữ liệu còn lại xuống DB).
3. Cập nhật `TaskMetric` với trạng thái cuối (`COMPLETED`/`FAILED`) và thời gian thực hiện.
4. Gửi email báo cáo nếu được cấu hình.

---

## 7. Best Practices

### 1. Cron Expression
- ✅ Sử dụng cron expression hợp lệ (test trên [crontab.guru](https://crontab.guru))
- ✅ Tránh chạy quá thường xuyên (mỗi phút) để tránh rate limit API
- ✅ Đặt lịch chạy vào thời điểm ít traffic (đêm, sáng sớm)

### 2. Timezone
- ✅ Luôn set timezone rõ ràng (đừng dựa vào server timezone)
- ✅ Sử dụng timezone hợp lệ theo IANA (ví dụ: `Asia/Ho_Chi_Minh`, không phải `GMT+7`)

### 3. Task Data
- ✅ Lưu đầy đủ params trong `taskData` (templateName, accounts, fields)
- ✅ Không lưu access token trong `taskData` (lấy từ user khi runtime)
- ✅ Validate taskData trước khi lưu DB

### 4. Error Handling
- ✅ Processor nên handle error gracefully (log lỗi nhưng không throw)
- ✅ Nếu 1 account fail, tiếp tục xử lý các account khác
- ✅ Sử dụng `removeOnFail` để tự động xóa failed jobs cũ

### 5. Performance
- ✅ Không chạy quá nhiều lịch cùng lúc (stagger execution time)
- ✅ Sử dụng `removeOnComplete` để tự động dọn dẹp Redis
- ✅ Monitor Redis memory usage

---

## Troubleshooting

### Vấn đề 1: Lịch không chạy
**Kiểm tra**:
1. `isActive` có = `true` không?
2. Cron expression có hợp lệ không?
3. Timezone có đúng không?
4. Job có trong Redis không? (`taskQueue.getRepeatableJobs()`)
5. Worker có đang chạy không?

### Vấn đề 2: Lịch chạy 2 lần
**Nguyên nhân**: Duplicate jobs trong Redis.
**Giải pháp**:
1. Kiểm tra Watchdog có đang chạy không
2. Xóa tất cả repeatable jobs: `await taskQueue.removeRepeatableByKey(key)`
3. Để Watchdog tự động khôi phục

### Vấn đề 3: Watchdog không hoạt động
**Kiểm tra**:
1. Process có đang chạy không? (`ps aux | grep schedule-entry`)
2. Kết nối Redis có ổn không?
3. Check logs có lỗi không?

### Vấn đề 4: Con trỏ (startDate) không được update
**Nguyên nhân**: Task execution bị lỗi trước khi update DB.
**Giải pháp**:
1. Check logs của task execution
2. Fix lỗi trong processor
3. Manually update `startDate` trong DB nếu cần

---

## Tóm tắt

**Module Schedule** là hệ thống hoàn chỉnh để quản lý lịch chạy tự động, bao gồm:

1. **Database (Prisma)** - Source of truth cho cấu hình lịch
2. **BullMQ (Redis)** - Execution engine cho repeatable jobs
3. **Watchdog** - Đảm bảo đồng bộ giữa DB và Redis
4. **Schedule Trigger** - Xử lý khi đến giờ chạy, có cơ chế catch-up
5. **API Controller/Service** - CRUD operations cho lịch

**Điểm mạnh**:
- ✅ Tự động phục hồi khi Redis restart
- ✅ Catch-up mechanism khi server down
- ✅ Config drift detection
- ✅ Multi-tenant support (userId)
- ✅ Flexible cron scheduling
- ✅ Timezone support

**Các file chính**:
- [src/services/schedule/schedule.service.js](src/services/schedule/schedule.service.js) - CRUD logic
- [src/core/schedulerWatchdog.js](src/core/schedulerWatchdog.js) - Sync loop
- [src/core/scheduleTrigger.js](src/core/scheduleTrigger.js) - Execution logic
- [src/schedule-entry.js](src/schedule-entry.js) - Watchdog entry point
- [src/api/controllers/schedule.controller.js](src/api/controllers/schedule.controller.js) - API endpoints
