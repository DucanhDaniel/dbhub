# Schedule API Documentation

This document describes the endpoints for managing task schedules (automated/recurring tasks).

**Base URL**: `/api/v1/schedules`

**Authentication**: All endpoints require a valid Access Token in the `Authorization` header (`Bearer <token>`).

## Endpoints

### 1. [GET] Get All Schedules
Retrieve all task schedules for the authenticated user.

- **URL**: `/`
- **Method**: `GET`
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    [
      {
        "id": "cmirocwsw0003qepo4whrdq3y",
        "userId": "cmiah10am0000qemsn515u97n",
        "name": "Chạy báo cáo GMV All Campaign",
        "taskData": {
            "params": {
                "endDate": "2025-10-01",
                "startDate": "2025-10-01",
                "templateName": "GMV All Campaign Performance",
                "selectedFields": [
                    "start_date",
                    "end_date",
                    "advertiser_id",
                    "advertiser_name",
                    "store_id",
                    "store_name",
                    "campaign_id",
                    "stat_time_day",
                    "campaign_name",
                    "cost",
                    "orders",
                    "roi",
                    "cost_per_order",
                    "gross_revenue",
                    "net_cost",
                    "roas_bid",
                    "operation_status",
                    "schedule_type",
                    "schedule_start_time",
                    "schedule_end_time",
                    "target_roi_budget",
                    "bid_type",
                    "max_delivery_budget"
                ],
                "shopsToProcess": [
                    {
                        "id": "7494600253418473607",
                        "name": "Test Store"
                    }
                ],
                "accountsToProcess": [
                    {
                        "id": "6967547145545105410",
                        "name": "Test Advertiser"
                    }
                ]
            },
            "taskType": "TIKTOK_GMV",
            "description": "TIKTOK_GMV TASK"
        },
        "cronExpression": "0 9 * * *",
        "timezone": "Asia/Ho_Chi_Minh",
        "isActive": false,
        "createdAt": "2025-12-04T16:53:12.081Z",
        "updatedAt": "2025-12-04T17:15:05.419Z"
      }
    ]
    ```

### 2. [POST] Create Schedule
Create a new automated task schedule.

- **URL**: `/`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "name": "Hourly sync",
    "cronExpression": "0 * * * *",
    "timezone": "Asia/Ho_Chi_Minh",
    "taskData": {
      "taskType": "GOOGLE_ADS",
      "params": { ... }
    }
  }
  ```
- **Response**:
  - **Code**: `201 Created`
  - **Content**:
    ```json
    {
      "id": "new_schedule_id",
      "name": "Hourly sync",
      "cronExpression": "0 * * * *",
      "isActive": true,
      "createdAt": "..."
    }
    ```

### 3. [PUT] Update Schedule
Update an existing task schedule's properties.

- **URL**: `/:id`
- **Method**: `PUT`
- **Path Parameters**:
  - `id` (required): The ID of the schedule to update.
- **Request Body**:
  ```json
  {
    "name": "Updated Name",
    "cronExpression": "30 8 * * *",
    "isActive": false
  }
  ```
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "id": "schedule_id",
      "name": "Updated Name",
      "cronExpression": "30 8 * * *",
      "isActive": false,
      "...": "..."
    }
    ```

### 4. [DELETE] Delete Schedule
Remove a task schedule.

- **URL**: `/:id`
- **Method**: `DELETE`
- **Path Parameters**:
  - `id` (required): The ID of the schedule to delete.
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "message": "Đã xóa lịch thành công"
    }
    ```
