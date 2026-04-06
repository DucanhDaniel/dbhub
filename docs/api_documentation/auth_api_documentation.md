# Authentication API Documentation

This document describes the authentication endpoints for the application.

**Base URL**: `/api/v1/auth`

## Endpoints

### 1. [POST] Register User
Create a new user account in the system.

- **URL**: `/register`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "username": "test",
    "password": "password",
    "email": "ducanh2002add@gmail.com",
    "phone": "0373961808"
  }
  ```

- **Success Response**:
  - **Code**: `201 Created`
  - **Content**:
    ```json
    {
      "message": "Tạo user thành công",
      "userId": "cmnfu8fm90000n501kuuomsdq"
    }
    ```

- **Error Responses**:
  - **Code**: `409 Conflict`
  - **Content** (Email exists):
    ```json
    {
      "message": "Email đã tồn tại"
    }
    ```
  - **Content** (Username exists):
    ```json
    {
      "message": "Username đã tồn tại"
    }
    ```

### 2. [POST] Login User
Authenticate a user and receive access and refresh tokens.

- **URL**: `/login`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "username": "test",
    "password": "password"
  }
  ```

- **Success Response**:
  - **Code**: `200 OK`
  - **Header**: `Set-Cookie: refreshToken=...; HttpOnly; ...`
  - **Content**:
    ```json
    {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "cmnfu8fm90000n501kuuomsdq",
        "username": "test",
        "email": "ducanh2002add@gmail.com"
      }
    }
    ```

- **Error Response**:
  - **Code**: `401 Unauthorized`
  - **Content**:
    ```json
    {
      "message": "Username hoặc mật khẩu không đúng"
    }
    ```

### 3. [POST] Refresh Token
Refresh the access token using the HttpOnly `refreshToken` cookie.

- **URL**: `/refresh`
- **Method**: `POST`
- **Cookies**: `refreshToken=...`
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "accessToken": "...",
      "user": { "id": "...", "username": "...", "email": "..." }
    }
    ```
  - **Code**: `401 Unauthorized` (Token missing) / `403 Forbidden` (Token invalid/expired)

### 4. [POST] Logout
Log out the user by clearing the `refreshToken` from the database and the cookie.

- **URL**: `/logout`
- **Method**: `POST`
- **Cookies**: `refreshToken=...`
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "message": "Đăng xuất thành công"
    }
    ```

### 5. [POST] Forgot Password
Request a password reset link/token.

- **URL**: `/forgot-password`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "email": "ducanh2002add@gmail.com"
  }
  ```
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "message": "Chúng tôi đã gửi OTP đặt lại mật khẩu. ..."
    }
    ```

### 6. [POST] Reset Password
Set a new password using a reset token.

- **URL**: `/reset-password`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "token": "...",
    "newPassword": "new_password_here"
  }
  ```
- **Response**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "message": "Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại."
    }
    ```
