# Enhanced Authentication and Authorization Prompt

## Authentication APIs

### 1. Login API
- **Endpoint:** `POST /api/v1/auth/login`
- **Request Body:**
  ```json
  {
    "email": "teacher@prison-edu.org",
    "password": "SecurePassword123",
    "rememberMe": true
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "a1b2c3d4-e5f6-7890-abcd-1234567890ab",
      "email": "teacher@prison-edu.org",
      "role": "TEACHER",
      "isActive": true,
      "preferredLanguage": "ENGLISH",
      "profile": {
        "firstName": "James",
        "lastName": "Wilson",
        "photoUrl": "/uploads/teachers/james-wilson.jpg"
      }
    }
  }
  ```
- **Error Response (401):**
  ```json
  {
    "status": "error",
    "message": "Invalid email or password"
  }
  ```

### 2. Refresh Token API
- **Endpoint:** `POST /api/v1/auth/refresh`
- **Request Body:**
  ```json
  {
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Success Response (200):** Same as login response

### 3. Logout API
- **Endpoint:** `POST /api/v1/auth/logout`
- **Request Body:**
  ```json
  {
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Logged out successfully"
  }
  ```

### 4. Logout All Devices API
- **Endpoint:** `POST /api/v1/auth/logout-all`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Logged out from all devices"
  }
  ```

### 5. Change Password API
- **Endpoint:** `POST /api/v1/auth/change-password`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "currentPassword": "CurrentPassword123",
    "newPassword": "NewSecurePassword456",
    "confirmPassword": "NewSecurePassword456"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Password changed successfully"
  }
  ```

## Implementation Instructions

1. **Authentication State Management:**
   - Store the user object, isAuthenticated flag, and loading states
   - Create actions for login, logout, and token refresh
   - Implement selectors to access auth state throughout the app
   - Store access token in memory (not localStorage)
   - Handle HTTP-only cookies for refresh tokens

2. **Login Page Design:**
   - Create a professionally designed login form with Federal Prison Commission branding
   - Use deep blue (#1a237e) and gold (#ffd700) color scheme
   - Display the prison commission logo prominently
   - Include email and password fields with validation
   - Add "Remember me" checkbox
   - Implement form validation with helpful error messages
   - Add password visibility toggle
   - Include language selector (Amharic, English, Afan Oromo)
   - Display security notices about unauthorized access

3. **Authentication Flow:**
   - Implement JWT-based authentication
   - Set up automatic token refresh before expiration
   - Handle 401 responses by refreshing token or redirecting to login
   - Add loading indicators during authentication processes
   - Create appropriate error messaging for failed auth attempts
   - Implement secure logout functionality

4. **Protected Routes:**
   - Create route protection based on user roles
   - Redirect unauthenticated users to login page
   - Handle unauthorized access based on user roles
   - Preserve original destination after successful login
   - Create role-specific layouts for protected routes

5. **Security Features:**
   - Implement session timeout (15 minutes of inactivity)
   - Add session timeout warnings before automatic logout
   - Create secure form submission handling
   - Add input sanitization to prevent XSS attacks
   - Implement CSRF protection for authentication
   - Add secure HTTP headers for all requests

6. **User Experience Considerations:**
   - Use appropriate loading states during authentication
   - Show clear error messages for authentication failures
   - Implement smooth transitions between auth states
   - Add helpful validation messages for password requirements
   - Create a responsive design that works on all devices
   - Ensure accessibility compliance for all auth components 