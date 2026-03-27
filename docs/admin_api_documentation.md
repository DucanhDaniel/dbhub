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
        "id": "...",
        "username": "...",
        "email": "...",
        "phone": "...",
        "role": "...",
        "createdAt": "...",
        "settings": { ... }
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
        "id": "...",
        "userId": "...",
        "name": "...",
        "taskData": { ... },
        "cronExpression": "...",
        "timezone": "...",
        "isActive": true,
        "createdAt": "...",
        "updatedAt": "..."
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
