# Cấu trúc Module Mới - Hướng dẫn chi tiết

## Tổng quan
Tài liệu này mô tả cấu trúc và các bước cần thiết khi thêm một module mới cùng cấp với các module hiện có (facebook, tiktok, pancake).

---

## 1. Cấu trúc thư mục Module

Mỗi module cần có cấu trúc chuẩn trong `src/services/<tên-module>/`:

```
<tên-module>/
├── index.js              # Entry point chính, dispatcher cho các processor
├── constants.js          # Cấu hình, templates, API endpoints
├── helpers.js            # Utility functions (lookup template, transform data)
├── api.js               # API client functions
├── processors/          # Business logic xử lý dữ liệu
│   ├── <type1>.js
│   ├── <type2>.js
│   └── <type3>.js
└── utils.js (optional)  # Module-specific utilities
```

### Ví dụ tham khảo:
- **Facebook**: [src/services/facebook/](src/services/facebook/)
  - Processors: accounts.js, billing.js, breakdown.js, daily.js, performance.js
- **TikTok**: [src/services/tiktok/](src/services/tiktok/)
  - Processors: bca_report.js, gmv_basic_report.js, gmv_detail_report.js, tta_report.js
- **Pancake**: [src/services/pancake/](src/services/pancake/)
  - Processors: basic.js, flattened.js

---

## 2. Chi tiết từng file

### A. `index.js` - Main Dispatcher

**Chức năng**: Điều hướng request đến processor phù hợp dựa trên template type.

**Pattern chuẩn**:
```javascript
export async function process<Module>Job(options, accessToken, userId, task_logger, writeData = true) {
  const { templateName } = options;

  // 1. Lấy config của template
  const templateConfig = get<Module>TemplateConfigByName(templateName);
  if (!templateConfig) {
    throw new Error(`Template không được hỗ trợ: "${templateName}"`);
  }

  // 2. Route đến processor dựa vào type
  let processorResult;
  switch (templateConfig.type) {
    case "TYPE_1":
      processorResult = await processType1(options, accessToken, task_logger);
      break;
    case "TYPE_2":
      processorResult = await processType2(options, accessToken, task_logger);
      break;
    default:
      throw new Error(`Template type không hỗ trợ: "${templateConfig.type}"`);
  }

  // 3. Ghi vào database (nếu writeData = true)
  if (writeData && processorResult) {
    if (processorResult.status !== "SUCCESS") {
      throw new Error(processorResult.message || "Processor failed");
    }

    if (processorResult.data && processorResult.data.length > 0) {
      const dbResult = await writeDataToDatabase(
        templateName,
        processorResult.data,
        userId,
        taskId
      );
      processorResult.newRows = dbResult.count;
    }
  }

  return processorResult;
}
```

**Parameters chuẩn**:
- `options/params/task` - Task configuration (templateName, dates, accounts, fields)
- `accessToken/apiKey` - Token xác thực
- `userId` - User ID cho database writes
- `task_logger` - Logger instance
- `writeData` - Flag bật/tắt ghi database

**Tham khảo**:
- [src/services/facebook/index.js](src/services/facebook/index.js)
- [src/services/tiktok/index.js](src/services/tiktok/index.js)
- [src/services/pancake/index.js](src/services/pancake/index.js)

---

### B. `constants.js` - Configuration

**Chức năng**: Định nghĩa cấu hình API, templates structure, và data transformation maps.

**Cấu trúc cần có**:

1. **API Configuration**:
```javascript
export const API_BASE_URL = "https://api.example.com";
export const API_VERSION = "v1.0";
```

2. **Templates Structure** (quan trọng nhất):
```javascript
export const <MODULE>_REPORT_TEMPLATES_STRUCTURE = [
  {
    groupName: "Tên nhóm template",
    templates: [
      {
        name: "Tên hiển thị của template",
        config: {
          type: "PROCESSOR_TYPE",           // Dùng để route trong index.js

          // API-specific parameters
          api_params: {
            endpoint: "/reports",
            method: "GET"
          },

          // User-selectable fields (hiển thị trên UI)
          selectable_fields: {
            "Danh mục 1": ["field1", "field2"],
            "Danh mục 2": ["field3", "field4"]
          },

          // Type-specific fields (tùy loại processor)
          campaign_fields: [...],
          insight_fields: [...],
          // hoặc
          selectable_dimensions: {...},
          selectable_metrics: {...}
        }
      }
    ]
  }
];
```

3. **Data Transformation Maps** (nếu cần):
```javascript
export const FIELD_MAPPING = { /* ... */ };
export const CONVERSION_RATES = { /* ... */ };
```

**Tham khảo**:
- [src/services/facebook/constants.js](src/services/facebook/constants.js)
- [src/services/tiktok/constants.js](src/services/tiktok/constants.js)

---

### C. `helpers.js` - Utility Functions

**Chức năng**: Các hàm tiện ích cho module.

**Functions cần có**:

1. **Template Lookup** (bắt buộc):
```javascript
export function get<Module>TemplateConfigByName(name) {
  for (const group of <MODULE>_REPORT_TEMPLATES_STRUCTURE) {
    if (group.templates && Array.isArray(group.templates)) {
      const found = group.templates.find((t) => t.name === name);
      if (found) return found.config;
    }
  }
  return null;
}
```

2. **Data Transformation Functions** (tùy nhu cầu):
- Flatten nested data
- Transform field names
- Apply business rules
- Format dates/numbers

3. **Logging Helpers**:
```javascript
export function logModule(task_logger, message, level = 'info') {
  task_logger[level](`[MODULE] ${message}`);
}
```

**Tham khảo**:
- [src/services/facebook/helpers.js](src/services/facebook/helpers.js)
- [src/services/tiktok/helpers.js](src/services/tiktok/helpers.js)

---

### D. `api.js` - API Client

**Chức năng**: Xử lý tất cả API calls đến third-party service.

**Patterns chuẩn**:

1. **Basic Fetch Function**:
```javascript
async function fetch<Module>Api(url, token, context = "") {
  const response = await axios.get(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    validateStatus: () => true
  });

  // Error handling
  if (response.status !== 200) {
    throw new Error(`API Error [${context}]: ${response.status}`);
  }

  if (response.data.error) {
    throw new Error(`API Error: ${response.data.error.message}`);
  }

  return response.data;
}
```

2. **Paginated Fetch** (cho API có pagination):
```javascript
export async function fetchAll<Module>Pages(endpoint, params, token, task_logger) {
  let allResults = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    task_logger.info(`Fetching page ${page}...`);
    const response = await fetch<Module>Api(endpoint, token);

    allResults.push(...response.data);

    hasMore = response.paging?.next || page < response.total_pages;
    page++;

    // Rate limiting
    await sleep(100);
  }

  return allResults;
}
```

3. **Resource Map Functions** (cho lookup tables):
```javascript
export async function get<Resource>Map(id, apiKey, task_logger) {
  const url = `${API_BASE_URL}/resources/${id}`;
  const response = await fetch<Module>Api(url, apiKey);

  const map = new Map();
  response.data.forEach(item => {
    map.set(item.id, item.name);
  });

  return map;
}
```

**Tham khảo**:
- [src/services/facebook/api.js](src/services/facebook/api.js)
- [src/services/tiktok/api.js](src/services/tiktok/api.js)
- [src/services/pancake/api.js](src/services/pancake/api.js)

---

### E. `processors/` - Business Logic

**Chức năng**: Xử lý logic nghiệp vụ, fetch data từ API, transform và return kết quả.

**Pattern chuẩn cho processor**:
```javascript
export async function process<Type>Report(params, config, accessToken, userId, task_logger) {
  task_logger.info(`[${params.templateName}] Bắt đầu xử lý...`);

  // 1. Extract và validate parameters
  const { startDate, endDate, selectedFields, accountsToProcess } = params;

  if (!accountsToProcess || accountsToProcess.length === 0) {
    throw new Error("Không có account nào được chọn");
  }

  // 2. Fetch data từ API (thường theo chunks/batches)
  let allData = [];

  for (const account of accountsToProcess) {
    task_logger.info(`Đang xử lý account: ${account.name || account.id}`);

    try {
      const data = await fetchApiData(
        account.id,
        startDate,
        endDate,
        selectedFields,
        accessToken,
        task_logger
      );

      allData.push(...data);
    } catch (error) {
      task_logger.error(`Lỗi khi xử lý account ${account.id}: ${error.message}`);
      // Quyết định có throw error hay continue
    }
  }

  // 3. Transform/process data
  const processedData = allData.map(row => {
    return {
      // Map các field theo cấu trúc database
      account_id: row.account_id,
      date_start: row.date_start,
      metric1: parseFloat(row.metric1),
      metric2: parseInt(row.metric2),
      // ... more fields
    };
  });

  // 4. Return standardized result
  task_logger.info(`Hoàn thành xử lý. Tổng: ${processedData.length} rows`);

  return {
    status: "SUCCESS",
    data: processedData,
    newRows: processedData.length,
    message: `Đã xử lý thành công ${processedData.length} rows`
  };
}
```

**Return structure bắt buộc**:
```javascript
{
  status: "SUCCESS" | "ERROR",
  data: [...],           // Array of processed records
  newRows: number,       // Count of new records
  message: string        // Success/error message
}
```

**Tham khảo**:
- [src/services/facebook/processors/](src/services/facebook/processors/)
- [src/services/tiktok/processors/](src/services/tiktok/processors/)

---

## 3. Tích hợp vào hệ thống

### A. Đăng ký trong Task Processor

**File**: [src/core/taskProcessor.js](src/core/taskProcessor.js)

**Thêm import**:
```javascript
import { process<Module>Job } from '../services/<module>/index.js';
```

**Thêm routing logic vào `processJobWorker`**:
```javascript
export const processJobWorker = async (job) => {
  const { task, userId, accessToken } = job.data;

  let result;

  if (task.taskType.startsWith("FACEBOOK_")) {
    result = await processFacebookJob(task.params, accessToken, userId, task_logger);
  }
  else if (task.taskType.startsWith("TIKTOK_")) {
    result = await processTiktokJob(task, accessToken, userId, task_logger);
  }
  else if (task.taskType.startsWith("POSCAKE_")) {
    result = await processPoscakeJob(task.params, accessToken, userId, task_logger, taskId);
  }
  // THÊM MODULE MỚI Ở ĐÂY
  else if (task.taskType.startsWith("<MODULE>_")) {
    result = await process<Module>Job(task.params, accessToken, userId, task_logger);
  }
  else {
    throw new Error(`Unknown task type: ${task.taskType}`);
  }

  return result;
};
```

**Naming convention**: Task type phải theo format `<MODULE>_<OPERATION>` (ví dụ: `GOOGLE_REPORT`, `SHOPEE_ANALYTICS`)

---

### B. Database Schema

**File**: [prisma/schema.prisma](prisma/schema.prisma)

**Quy tắc đặt tên bảng**:
- Format: `<module_prefix>_<report_name>`
- Ví dụ:
  - `fad_campaign_overview_report` (Facebook Ads Data)
  - `tta_campaign_performance` (TikTok Ads)
  - `gad_campaign_performance` (Google Ads Data - ví dụ)

**Model structure chuẩn**:
```prisma
model <PREFIX>_<ReportName> {
  // Primary key (bắt buộc)
  pkId      String   @id @default(uuid())

  // Multi-tenancy (bắt buộc)
  user_id   String

  // Timestamp (bắt buộc)
  createdAt DateTime @default(now())

  // Business fields (tùy theo API response)
  account_id   String?
  campaign_id  String?
  campaign_name String?
  date_start   DateTime?
  date_stop    DateTime?
  spend        Float?
  impressions  Int?
  clicks       Int?
  // ... more fields

  // Unique constraint (bắt buộc - tránh duplicate data)
  @@unique([user_id, account_id, campaign_id, date_start, date_stop])

  // Index cho performance (bắt buộc)
  @@index([user_id])

  // Table name mapping
  @@map("<module_prefix>_<report_name>")
}
```

**Sau khi tạo model**:
```bash
npx prisma migrate dev --name add_<module>_tables
npx prisma generate
```

---

### C. Data Writer Configuration

**File**: [src/db/dataWriter.js](src/db/dataWriter.js)

**1. Thêm template mapping**:
```javascript
const TEMPLATE_MAP = {
  // ... existing templates

  // NEW MODULE TEMPLATES
  "Template Name 1": {
    tableName: "<prefix>_<report_name>",
    conflictTarget: ["account_id", "campaign_id", "date_start", "date_stop"],
    filter_spend: true,              // Optional: filter records with spend > 0
    insightDateKey: ["date_start", "date_stop"]  // Optional: date fields
  },
  "Template Name 2": {
    tableName: "<prefix>_<report_name_2>",
    conflictTarget: ["id", "date"],
  }
};
```

**2. Update TYPE_CONFIG** (nếu có fields mới):
```javascript
const TYPE_CONFIG = {
  TEXT: new Set([
    // ... existing fields
    "new_text_field"
  ]),
  FLOAT: new Set([
    // ... existing fields
    "new_float_metric"
  ]),
  INTEGER: new Set([
    // ... existing fields
    "new_int_metric"
  ]),
  DATE: new Set([
    // ... existing fields
    "new_date_field"
  ])
};
```

**3. Update KEY_MAP** (nếu cần map friendly names):
```javascript
const KEY_MAP = {
  // ... existing mappings
  "Friendly Field Name": "database_column_name",
  "Cost Per Click": "cpc",
  "Return On Ad Spend": "roas"
};
```

---

## 4. Environment Variables

**File**: `.env`

Thêm các biến môi trường cần thiết cho module:
```env
# Module-specific configuration
<MODULE>_API_BASE_URL=https://api.example.com
<MODULE>_API_VERSION=v1.0
<MODULE>_API_TIMEOUT=30000

# Existing configuration
DATABASE_URL=postgresql://...
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=...
```

---

## 5. Testing

**Tạo test files** theo cấu trúc:
```
test/services/<module>/
├── processor/
│   ├── <type1>.js
│   ├── <type2>.js
│   └── <type3>.js
└── api.test.js
```

**Test structure cơ bản**:
```javascript
import { describe, it, expect, beforeAll } from '@jest/globals';
import { process<Type>Report } from '../../../src/services/<module>/processors/<type>.js';

describe('<Module> - <Type> Processor', () => {
  const mockParams = {
    templateName: "Template Name",
    startDate: "2024-01-01",
    endDate: "2024-01-31",
    selectedFields: ["field1", "field2"],
    accountsToProcess: [{ id: "123", name: "Test Account" }]
  };

  it('should process report successfully', async () => {
    const result = await process<Type>Report(
      mockParams,
      mockConfig,
      mockToken,
      mockUserId,
      mockLogger
    );

    expect(result.status).toBe("SUCCESS");
    expect(result.data).toBeInstanceOf(Array);
    expect(result.newRows).toBeGreaterThan(0);
  });
});
```

---

## 6. Checklist hoàn chỉnh

### Bước 1: Tạo cấu trúc module
- [ ] Tạo thư mục `src/services/<module>/`
- [ ] Tạo `index.js` - Main dispatcher
- [ ] Tạo `constants.js` - Templates & config
- [ ] Tạo `helpers.js` - Utility functions
- [ ] Tạo `api.js` - API client
- [ ] Tạo `processors/` directory và các processor files

### Bước 2: Implement logic
- [ ] Define templates structure trong `constants.js`
- [ ] Implement template lookup trong `helpers.js`
- [ ] Implement API client functions trong `api.js`
- [ ] Implement processors với standardized return structure
- [ ] Implement main dispatcher trong `index.js`

### Bước 3: Database integration
- [ ] Define Prisma models trong `schema.prisma`
- [ ] Run migration: `npx prisma migrate dev`
- [ ] Update `TEMPLATE_MAP` trong `dataWriter.js`
- [ ] Update `TYPE_CONFIG` nếu có fields mới
- [ ] Update `KEY_MAP` nếu cần field mapping

### Bước 4: System integration
- [ ] Import module vào `taskProcessor.js`
- [ ] Thêm routing logic cho task type mới
- [ ] Thêm environment variables vào `.env`
- [ ] Test end-to-end flow

### Bước 5: Testing
- [ ] Tạo test files
- [ ] Viết unit tests cho processors
- [ ] Viết integration tests
- [ ] Test với real API (nếu có sandbox)

---

## 7. Các files quan trọng cần tham khảo

### Core Files
- [src/core/taskProcessor.js](src/core/taskProcessor.js) - Task routing
- [src/core/jobQueue.js](src/core/jobQueue.js) - BullMQ queue setup
- [src/db/dataWriter.js](src/db/dataWriter.js) - Database writer
- [prisma/schema.prisma](prisma/schema.prisma) - Database schema

### Example Modules
- [src/services/facebook/](src/services/facebook/) - Comprehensive example
- [src/services/tiktok/](src/services/tiktok/) - Another pattern
- [src/services/pancake/](src/services/pancake/) - Simpler example

### Utilities
- [src/utils/task_logger.js](src/utils/task_logger.js) - Task logging
- [src/utils/sleep.js](src/utils/sleep.js) - Rate limiting helper

---

## 8. Best Practices

### Code Quality
- ✅ Sử dụng async/await thay vì callbacks
- ✅ Handle errors properly với try-catch
- ✅ Log đầy đủ với task_logger
- ✅ Validate input parameters
- ✅ Return standardized result structure

### Performance
- ✅ Batch API calls khi có thể
- ✅ Use sleep() để tránh rate limits
- ✅ Chunk data khi write database (dataWriter tự động)
- ✅ Implement pagination cho large datasets

### Security
- ✅ Không log sensitive data (tokens, passwords)
- ✅ Validate user_id để đảm bảo multi-tenancy
- ✅ Sanitize input trước khi gọi API
- ✅ Handle API errors gracefully

### Maintainability
- ✅ Follow existing naming conventions
- ✅ Document complex logic với comments
- ✅ Keep processors focused và single-responsibility
- ✅ Reuse common utilities thay vì duplicate code

---

## Kết luận

Để thêm một module mới cùng cấp với facebook, tiktok, pancake, bạn cần:

1. **Tạo cấu trúc module** với 5 files chính + processors directory
2. **Define templates** trong constants.js theo structure chuẩn
3. **Implement API client** trong api.js
4. **Viết processors** với standardized return structure
5. **Tạo main dispatcher** trong index.js
6. **Thêm database models** trong Prisma schema
7. **Configure data writer** với template mappings
8. **Đăng ký module** trong taskProcessor.js
9. **Thêm environment variables**
10. **Viết tests**

Pattern này đã được chứng minh hiệu quả qua 3 modules hiện có và đảm bảo consistency, maintainability và scalability cho hệ thống.
