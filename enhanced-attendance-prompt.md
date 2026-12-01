# Enhanced Attendance Management Prompt

## Attendance Management APIs

### 1. Record Attendance API
- **Endpoint:** `POST /api/v1/attendance`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "date": "2023-07-15T09:00:00Z",
    "status": "PRESENT",
    "notes": "Arrived on time",
    "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
    "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv"
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "att-12345",
      "date": "2023-07-15T09:00:00Z",
      "status": "PRESENT",
      "notes": "Arrived on time",
      "createdAt": "2023-07-15T09:15:00Z",
      "updatedAt": "2023-07-15T09:15:00Z",
      "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
      "student": {
        "registrationId": "STU-2023-001",
        "user": {
          "profile": {
            "firstName": "John",
            "lastName": "Doe",
            "photoUrl": "/uploads/students/john-doe.jpg"
          }
        }
      },
      "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
      "course": {
        "code": "MATH-101",
        "name": {
          "ENGLISH": "Basic Mathematics"
        }
      },
      "teacherId": "e8f90g12-i3j4-5678-klmn-012345pqrstu"
    }
  }
  ```

### 2. Batch Record Attendance API
- **Endpoint:** `POST /api/v1/attendance/batch`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "date": "2023-07-15T09:00:00Z",
    "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
    "attendances": [
      {
        "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
        "status": "PRESENT",
        "notes": ""
      },
      {
        "studentId": "c6d78e90-f2g3-4567-hijk-890123lmnopq",
        "status": "ABSENT",
        "notes": "Security restriction"
      },
      {
        "studentId": "d7e89f01-g3h4-5678-ijkl-901234mnopqr",
        "status": "LATE",
        "notes": "Arrived 15 minutes late"
      }
    ]
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "recorded": 3,
      "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
      "date": "2023-07-15T09:00:00Z"
    }
  }
  ```

### 3. Get Attendance Records API
- **Endpoint:** `GET /api/v1/attendance`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  courseId=f9g01h23-j4k5-6789-lmno-123456qrstuv
  studentId=b5c67d89-f1e2-3456-ghij-789012klmnop
  status=PRESENT
  dateFrom=2023-07-01
  dateTo=2023-07-31
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "att-12345",
        "date": "2023-07-15T09:00:00Z",
        "status": "PRESENT",
        "notes": "Arrived on time",
        "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
        "student": {
          "registrationId": "STU-2023-001",
          "user": {
            "profile": {
              "firstName": "John",
              "lastName": "Doe"
            }
          }
        },
        "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
        "course": {
          "code": "MATH-101",
          "name": {
            "ENGLISH": "Basic Mathematics"
          }
        }
      }
      // More attendance records...
    ],
    "pagination": {
      "total": 65,
      "page": 1,
      "limit": 20,
      "totalPages": 4
    }
  }
  ```

### 4. Get Attendance by ID API
- **Endpoint:** `GET /api/v1/attendance/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Full attendance record
    }
  }
  ```

### 5. Update Attendance API
- **Endpoint:** `PUT /api/v1/attendance/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "status": "LATE",
    "notes": "Updated: Arrived 20 minutes late due to security check"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated attendance record
    }
  }
  ```

### 6. Delete Attendance API
- **Endpoint:** `DELETE /api/v1/attendance/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Attendance record deleted successfully"
  }
  ```

### 7. Get Attendance Statistics API
- **Endpoint:** `GET /api/v1/attendance/statistics`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  courseId=f9g01h23-j4k5-6789-lmno-123456qrstuv
  studentId=b5c67d89-f1e2-3456-ghij-789012klmnop
  dateFrom=2023-07-01
  dateTo=2023-07-31
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "total": 20,
      "present": 16,
      "absent": 2,
      "late": 2,
      "attendanceRate": 80.0,
      "presentRate": 80.0,
      "absentRate": 10.0,
      "lateRate": 10.0,
      "trend": [
        {
          "date": "2023-07-01",
          "present": 18,
          "absent": 1,
          "late": 1,
          "total": 20
        },
        // More trend data...
      ]
    }
  }
  ```

## Implementation Instructions

1. **Attendance Management Overview:**
   - Create a comprehensive attendance tracking system adapted for prison education
   - Design interfaces with Federal Prison Commission branding
   - Implement security-aware attendance functionality
   - Create attendance tracking that considers facility lockdowns and restrictions
   - Build interfaces for both individual and batch attendance recording

2. **Attendance Recording Interface:**
   - Design a quick attendance recording interface for teachers with:
     - Class roster view with student photos and security levels
     - Single-click present/absent/late toggling
     - Batch update capabilities for multiple students
     - Notes field for recording attendance circumstances
     - Security incident integration for absences
     - Room/location confirmation
     - Date/time selection with validation
   - Create an optimized mobile view for taking attendance on tablets
   - Implement offline capability with synchronization
   - Add student search and filtering within the attendance interface
   - Create automatic status suggestions based on facility status

3. **Attendance Calendar View:**
   - Design a calendar-based attendance visualization showing:
     - Daily/weekly/monthly attendance patterns
     - Color-coded status indicators (present, absent, late)
     - Class schedule integration
     - Facility lockdown indicators
     - Security incident overlays
     - Special event indicators
   - Implement filtering by course, student, date range
   - Add drill-down capabilities to view detailed records
   - Create printable attendance calendar reports
   - Implement export functionality for attendance calendars

4. **Attendance Analytics:**
   - Design attendance analytics dashboards with:
     - Attendance rate visualizations (overall, by course, by student)
     - Trend analysis over time
     - Comparative attendance analysis between courses
     - Security level impact on attendance
     - Correlation between attendance and performance
     - Absence pattern detection
   - Create automated attendance warning system for:
     - Students with declining attendance rates
     - Courses with below-average attendance
     - Patterns suggesting attendance issues
   - Implement predictive analytics for attendance risks
   - Create recommended interventions based on attendance data

5. **Attendance Reporting:**
   - Design comprehensive attendance reports for:
     - Individual student attendance records
     - Course-wide attendance statistics
     - Department/program attendance overviews
     - Compliance reporting for mandatory education
     - Attendance certifications for parole reviews
   - Create customizable report templates
   - Implement batch report generation
   - Add automatic scheduled report delivery
   - Create export options (PDF, Excel, CSV)

6. **Security and Facility Integration:**
   - Implement attendance recording with security considerations:
     - Integration with facility lockdown status
     - Security level access validation
     - Movement restrictions checking
     - Temporary absence categorization (medical, legal, etc.)
     - Excused absence management with documentation
   - Create security incident reporting related to attendance
   - Add facility transfer handling for attendance continuity
   - Implement automatic notifications for security-related absences

7. **Mobile and Offline Capabilities:**
   - Design mobile-optimized attendance recording:
     - Touch-friendly interfaces for tablets
     - Simplified roster views for small screens
     - Barcode/ID scanning for quick attendance (where permitted)
     - Gesture-based attendance marking
   - Implement offline attendance recording:
     - Local storage of class rosters
     - Offline attendance marking
     - Synchronization on reconnection
     - Conflict resolution for overlapping records
     - Clear visual indicators of sync status

8. **Integration with Other Modules:**
   - Create seamless integration with:
     - Course schedules and calendar
     - Student profiles and records
     - Grade and performance tracking
     - Security classification system
     - Rehabilitation progress tracking
     - Notification system for absence alerts
   - Implement automatic grade implications for attendance
   - Add attendance prerequisite checking for certifications
   - Create attendance-based privilege system integration 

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