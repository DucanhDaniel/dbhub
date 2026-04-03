# Admin API Documentation

All admin endpoints require a valid Access Token and the user must have the `ADMIN` role.

**Base URL**: `/api/v1/admin`

## Endpoints

### 1. [GET] Get System Statistics
Retrieve high-level system overview for the dashboard.
- **Endpoint**: `/stats`
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "userCount": 15,
      "activeSchedules": 8,
      "totalExecutions": 1250,
      "dbSize": "256 MB"
    }
  }
  ```

### 2. [GET] Get User Usage
Retrieve storage usage statistics (rows written) categorized by user and table.
- **Endpoint**: `/usage`
- **Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "userId": "...",
        "username": "...",
        "email": "...",
        "totalRows": 15420,
        "totalSizeMB": 12.5,
        "tableDetails": {
          "fad_campaign_overview_report": { "rows": 5000, "sizeMB": 4.2 },
          "gga_ad_performance_report": { "rows": 10420, "sizeMB": 8.3 }
        }
      }
    ]
  }
  ```

### 3. [GET] Get All Users
List all registered users and their basic information.
- **Endpoint**: `/users`
- **Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "cmn7m8icb0000qemcfqtnpbhw",
        "username": "daingo2005",
        "email": "ducanh.opendb@gmail.com",
        "phone": "0373961808",
        "role": "ADMIN",
        "createdAt": "2026-03-26T22:26:27.140Z",
        "updatedAt": "2026-03-26T22:26:27.140Z",
        "settings": {}
      }
    ]
  }
  ```

### 4. [PATCH] Update User
Update a specific user's properties (role, email, phone, or settings).
- **Endpoint**: `/users/:id`
- **Body Parameters**:
  - `role` (optional): "ADMIN" | "USER"
  - `email` (optional): string
  - `phone` (optional): string
  - `settings` (optional): object
- **Response**:
  ```json
  {
    "success": true,
    "data": { ... updated user object ... }
  }
  ```

### 5. [GET] Get User Schedules
Retrieve all task schedules for a specific user.
- **Endpoint**: `/users/:userId/schedules`
- **Response**:
  ```json
  {
    "success": true,
    "data": [
        {
            "id": "cmn5nz3uy000bqe0otp515cer",
            "userId": "cmm26ld1s0000qem0ixg28cok",
            "name": "Auto Test Campaign Overview Report 1774420203836",
            "taskData": {
                "params": {
                    "endDate": "2026-03-25",
                    "startDate": "2026-03-25",
                    "templateName": "Campaign Overview Report",
                    "selectedFields": [
                        "campaign_id",
                        "campaign_name",
                        "objective",
                        "account_id",
                        "account_name",
                        "status",
                        "effective_status",
                        "start_time",
                        "stop_time",
                        "created_time",
                        "updated_time",
                        "buying_type",
                        "bid_strategy",
                        "spend",
                        "impressions",
                        "reach",
                        "clicks",
                        "cpc",
                        "cpm",
                        "ctr",
                        "date_start",
                        "date_stop",
                        "New Messaging Connections",
                        "Cost per New Messaging",
                        "New Messaging Connections (N)",
                        "Cost per New Messaging (N)",
                        "Leads",
                        "Cost Leads",
                        "Purchases",
                        "Cost Purchases",
                        "Purchase Value",
                        "Purchase ROAS",
                        "Website Purchases",
                        "On-Facebook Purchases",
                        "Hoàn tất đăng ký",
                        "Chi phí / Hoàn tất đăng ký",
                        "ThruPlay",
                        "Chi phí / ThruPlay"
                    ],
                    "accountsToProcess": [
                        {
                            "id": "act_948290596967304",
                            "name": "t"
                        }
                    ]
                },
                "taskType": "FACEBOOK_FAD"
            },
            "cronExpression": "* * * * *",
            "timezone": "Asia/Ho_Chi_Minh",
            "isActive": true,
            "createdAt": "2026-03-25T06:30:03.851Z",
            "updatedAt": "2026-03-25T06:31:00.659Z"
        }
    ]
  }
  ```

### 6. [PATCH] Update Schedule
Update a specific task schedule's properties.
- **Endpoint**: `/schedules/:id`
- **Body Parameters**:
  - `name` (optional): string
  - `taskData` (optional): object
  - `cronExpression` (optional): string
  - `timezone` (optional): string
  - `isActive` (optional): boolean
- **Response**:
  ```json
  {
    "success": true,
    "data": { ... updated schedule object ... }
  }
  ```

### 7. [GET] Get User Metrics
Retrieve task execution metrics for a specific user.
- **Endpoint**: `/users/:userId/metrics`
- **Query Parameters**:
  - `skip` (optional): number of records to skip (default: 0)
  - `take` (optional): number of records to take (default: 50)
- **Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "...",
        "taskId": "...",
        "userId": "...",
        "taskType": "...",
        "status": "...",
        "durationMs": 1200,
        "rowsWritten": 150,
        "apiCalls": 5,
        "createdAt": "...",
        "scheduleId": "...",
        "description": "...",
        "runType": "MANUAL",
        "inputParams": { ... },
        "schedule": { "name": "..." }
      }
    ]
  }
  ```
