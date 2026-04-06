# Data API Documentation

This document describes the endpoints for querying and managing extracted data (reports).

**Base URL**: `/api/v1/data`

**Authentication**: All endpoints require a valid Access Token in the `Authorization` header (`Bearer <token>`).

## Endpoints

### 1. [GET] Query Data
Retrieve extracted report data based on parameters like sheet name and filters.

- **URL**: `/query`
- **Method**: `GET`
- **Query Parameters**:
  - `sheetName` (required): The name of the table or sheet to query.
  - `startDate` (optional): Filter by start date.
  - `endDate` (optional): Filter by end date.
  - `limit` (optional): Maximum number of records to return.
  - `page` (optional): Page number.
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "...",
          "campaign_name": "Summer Sale",
          "spend": 150.5,
          "impressions": 12000,
          "...": "..."
        }
      ],
      "pagination": {
        "page": "1",
        "limit": 21,
        "totalRows": 10712,
        "totalPages": 511
      }
    }
    ```

### 2. [DELETE] Delete Data
Remove specific data records from a report sheet.

- **URL**: `/delete`
- **Method**: `DELETE`
- **Request Body**:
  ```json
  {
    "sheetName": "facebook_ads_report",
    "pkIds": ["id_1", "id_2", "id_3"]
  }
  ```
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "message": "Đã xóa 3 bản ghi thành công"
    }
    ```
  - **Code**: `400 Bad Request`: If `pkIds` is missing or not an array.
