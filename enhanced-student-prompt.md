# Enhanced Student Management Prompt

## Student Management APIs

### 1. Create Student API
- **Endpoint:** `POST /api/v1/students`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body (multipart/form-data):**
  ```json
  {
    "email": "student1@prison-edu.org",
    "password": "SecurePassword123",
    "firstName": "John",
    "lastName": "Doe",
    "gender": "MALE",
    "phone": "+1234567890",
    "address": "Block C, Cell 123",
    "photo": "[binary file data]",
    "inmateInfo": {
      "inmateId": "INM-12345",
      "sentenceStart": "2022-01-15T00:00:00Z",
      "sentenceEnd": "2025-07-15T00:00:00Z",
      "crimeType": "MODERATE",
      "securityLevel": 2,
      "medicalNotes": "No specific medical concerns",
      "emergencyContact": "Jane Doe, +9876543210"
    }
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "b5c67d89-f1e2-3456-ghij-789012klmnop",
      "registrationId": "STU-2023-001",
      "enrollmentDate": "2023-06-10T14:30:00Z",
      "currentSemester": 1,
      "userId": "c6d78e90-f2g3-4567-hijk-890123lmnopq",
      "user": {
        "id": "c6d78e90-f2g3-4567-hijk-890123lmnopq",
        "email": "student1@prison-edu.org",
        "role": "STUDENT",
        "isActive": true,
        "preferredLanguage": "ENGLISH",
        "profile": {
          "firstName": "John",
          "lastName": "Doe",
          "gender": "MALE",
          "phone": "+1234567890",
          "address": "Block C, Cell 123",
          "photoUrl": "/uploads/students/john-doe.jpg"
        }
      },
      "inmateInfo": {
        "inmateId": "INM-12345",
        "sentenceStart": "2022-01-15T00:00:00Z",
        "sentenceEnd": "2025-07-15T00:00:00Z",
        "crimeType": "MODERATE",
        "securityLevel": 2,
        "medicalNotes": "No specific medical concerns",
        "emergencyContact": "Jane Doe, +9876543210"
      }
    }
  }
  ```

### 2. Get All Students API
- **Endpoint:** `GET /api/v1/students`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  search=John
  gender=MALE
  crimeType=MODERATE
  securityLevel=2
  currentSemester=1
  isActive=true
  enrollmentDateFrom=2023-01-01
  enrollmentDateTo=2023-12-31
  page=1
  limit=10
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "b5c67d89-f1e2-3456-ghij-789012klmnop",
        "registrationId": "STU-2023-001",
        "enrollmentDate": "2023-06-10T14:30:00Z",
        "currentSemester": 1,
        "userId": "c6d78e90-f2g3-4567-hijk-890123lmnopq",
        "user": {
          "id": "c6d78e90-f2g3-4567-hijk-890123lmnopq",
          "email": "student1@prison-edu.org",
          "role": "STUDENT",
          "isActive": true,
          "profile": {
            "firstName": "John",
            "lastName": "Doe",
            "gender": "MALE",
            "photoUrl": "/uploads/students/john-doe.jpg"
          }
        },
        "inmateInfo": {
          "inmateId": "INM-12345",
          "sentenceStart": "2022-01-15T00:00:00Z",
          "sentenceEnd": "2025-07-15T00:00:00Z",
          "crimeType": "MODERATE",
          "securityLevel": 2
        }
      }
      // More students...
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 10,
      "totalPages": 5
    }
  }
  ```

### 3. Get Student by ID API
- **Endpoint:** `GET /api/v1/students/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Full student object with details
    }
  }
  ```

### 4. Update Student API
- **Endpoint:** `PUT /api/v1/students/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body (multipart/form-data):**
  ```json
  {
    "firstName": "John",
    "lastName": "Doe Updated",
    "gender": "MALE",
    "phone": "+1234567890",
    "address": "Block D, Cell 456",
    "photo": "[binary file data]",
    "isActive": true,
    "inmateInfo": {
      "inmateId": "INM-12345",
      "securityLevel": 3,
      "medicalNotes": "Updated medical notes",
      "emergencyContact": "Jane Doe, +9876543210"
    }
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated student object
    }
  }
  ```

### 5. Delete Student API
- **Endpoint:** `DELETE /api/v1/students/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Student deleted successfully"
  }
  ```

### 6. Upload Student Photo API
- **Endpoint:** `POST /api/v1/students/{id}/photo`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body (multipart/form-data):**
  ```
  photo: [binary file data]
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "photoUrl": "/uploads/students/john-doe-updated.jpg"
    }
  }
  ```

## Implementation Instructions

1. **Student Management Module Overview:**
   - Create a comprehensive student management system tailored for prison inmates
   - Implement role-based access (ADMIN full access, TEACHER limited access)
   - Design all components with Federal Prison Commission branding
   - Ensure all student data handling follows privacy and security protocols
   - Create specialized UI elements for inmate-specific information

2. **Student List View:**
   - Create a filterable, sortable table of student inmates
   - Include student photo, name, inmate ID, and security level
   - Add visual indicators for security classifications
   - Implement bulk actions for administrators (export, print IDs)
   - Create student status indicators (active, released, transferred)
   - Add quick view functionality for essential information
   - Implement pagination and search functionality

3. **Student Profile Page:**
   - Design a comprehensive profile view with tabs:
     - Personal Information (with privacy controls)
     - Inmate Details (visible only to admin/teachers)
     - Academic Progress (courses, grades, achievements)
     - Attendance Record
     - Behavior and Participation Metrics
     - Documents and Records
   - Add sentence duration visualization with countdown to release
   - Create visual indicators for security level and restrictions
   - Implement education-to-release planning tools
   - Add history of facility transfers
   - Include printable reports and certificates

4. **Student Registration Form:**
   - Create a multi-step registration process:
     - Step 1: Basic personal information
     - Step 2: Inmate details and security classification
     - Step 3: Educational background and placement
     - Step 4: Document uploads and photo
     - Step 5: Review and confirmation
   - Implement validation matching backend requirements
   - Add inmate ID integration and verification
   - Create security classification selection with appropriate warnings
   - Include course recommendations based on sentence duration
   - Add emergency contact information and release planning

5. **Student Data Management:**
   - Implement proper data handling for sensitive inmate information
   - Create export functionality for reports (PDF, Excel)
   - Add data masking for sensitive information based on user role
   - Implement audit logging for all student data changes
   - Create student document management with security controls
   - Add automatic data archiving for released inmates

6. **Inmate-Specific Features:**
   - Design sentence duration tracking with visual timeline
   - Create release date countdown and notifications
   - Implement education-to-release planning tools
   - Add behavior-based privilege indicators
   - Create facility transfer handling with education continuity
   - Implement security level restrictions on educational access
   - Add rehabilitative progress tracking

7. **Print Features:**
   - Design printable student ID cards with security features
   - Create progress report templates for different purposes
   - Implement certificate generation for completed courses
   - Add transcript generation functionality
   - Create printable release preparation documents

8. **Mobile Considerations:**
   - Design responsive layouts for all student management screens
   - Create optimized mobile views for attendance taking
   - Implement simplified student profile view for mobile
   - Add offline capabilities for basic student information 

the ui must be modern profectional and beautiful top of the time