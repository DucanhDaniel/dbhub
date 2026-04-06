# User Properties API Documentation

This document describes the endpoints for managing user-specific properties and settings.

**Base URL**: `/api/v1/users/settings`

**Authentication**: All endpoints require a valid Access Token in the `Authorization` header (`Bearer <token>`).

## Endpoints

### 1. [GET] Get All Settings
Retrieve all settings for the authenticated user.

- **URL**: `/`
- **Method**: `GET`
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "data": {
        "theme": "dark",
        "language": "vi",
        "FB_ACCESS_TOKEN": "...",
        "last_project": "default"
      }
    }
    ```

### 2. [PATCH] Update Multiple Settings
Merge new settings with the existing user settings.

- **URL**: `/`
- **Method**: `PATCH`
- **Request Body**:
  ```json
  {
    "theme": "light",
    "last_project": "project_123"
  }
  ```
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "data": {
        "theme": "light",
        "language": "vi",
        "last_project": "project_123",
        "...": "..."
      }
    }
    ```

### 3. [GET] Get Single Setting
Retrieve the value of a specific setting by its key.

- **URL**: `/:key`
- **Method**: `GET`
- **Examples**: 
  - `GET /api/v1/users/settings/FB_ACCESS_TOKEN`
  - `GET /api/v1/users/settings/TASK_MANAGER_HISTORY` (Special case: returns task history)
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "key": "FB_ACCESS_TOKEN",
      "value": "your_token_here"
    }
    ```
    *If the key does not exist, `value` will be `null`.*

### 4. [POST] Set Single Setting
Set or update the value for a specific setting key.

- **URL**: `/:key`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "value": "new_value_here"
  }
  ```
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "data": {
        "key": "value",
        "...": "..."
      }
    }
    ```
