# Task API Documentation

This document describes the endpoints for managing and monitoring tasks.

**Base URL**: `/api/v1/task`

**Authentication**: All endpoints require a valid Access Token in the `Authorization` header (`Bearer <token>`).

## Endpoints

### 1. [GET] Get Task History
Retrieve the history of tasks for the authenticated user.

- **URL**: `/history`
- **Method**: `GET`
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    [
      {
        "id": "cmnfu8fm90000n501kuuomsdq",
        "type": "FACEBOOK_REPORT",
        "status": "COMPLETED",
        "createdAt": "2026-04-01T09:00:00Z",
        "...": "..."
      }
    ]
    ```

### 2. [DELETE] Delete Task History
Remove all task history records for the authenticated user.

- **URL**: `/history`
- **Method**: `DELETE`
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "message": "Lịch sử task đã được xóa thành công"
    }
    ```

### 3. [POST] Initiate Task
Initialize a new task with specific parameters.

- **URL**: `/initiate`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "taskType": "FACEBOOK_V2",
    "params": {
      "start_date": "2026-03-25",
      "end_date": "2026-03-25",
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
    }
  }
  ```
- **Response**:
  - **Code**: `201 Created`
  - **Content**:
    ```json
    {
      "id": "taskId_123",
      "userId": "userId_456",
      "taskType": "FACEBOOK_V2",
      "status": "PENDING",
      "createdAt": "..."
    }
    ```

### 4. [POST] Execute Task
Trigger the execution of the user's pending task(s).

- **URL**: `/execute`
- **Method**: `POST`
- **Response**:
  - **Code**: `202 Accepted`
  - **Content**:
    ```json
    {
      "success": true,
      "message": "Task đã được chấp nhận và đang xử lý.",
      "task": {
        "id": "...",
        "status": "RUNNING",
        "...": "..."
      }
    }
    ```

### 5. [GET] Get Task Parameters
Retrieve the input parameters used when the task was initiated.

- **URL**: `/get/task-param`
- **Method**: `GET`
- **Query Parameters**:
  - `taskId` (required): The ID of the task.
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "ad_account_id": "act_123456789",
      "date_preset": "last_30d"
    }
    ```

### 6. [GET] Get Task Status
Check the current status of a specific task.

- **URL**: `/get/status`
- **Method**: `GET`
- **Query Parameters**:
  - `taskId` (required): The ID of the task.
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "id": "...",
      "status": "RUNNING",
      "progress": 45,
      "message": "Processing batch 2/5",
      "updatedAt": "..."
    }
    ```

### 7. [POST] Stop Task
Stop a running task.

- **URL**: `/stop/:taskId`
- **Method**: `POST`
- **Path Parameters**:
  - `taskId` (required): The ID of the task to stop.
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "message": "Task đã được dừng thành công"
    }
    ```

### 8. [GET] Get Task Logs
Retrieve the execution logs for a specific task.

- **URL**: `/logs/:taskId`
- **Method**: `GET`
- **Path Parameters**:
  - `taskId` (required): The ID of the task.
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    [
      {
        "timestamp": "2026-04-01T09:01:00Z",
        "level": "INFO",
        "message": "Starting data extraction..."
      },
      {
        "timestamp": "2026-04-01T09:02:00Z",
        "level": "DEBUG",
        "message": "Fetched 500 rows from API."
      }
    ]
    ```
