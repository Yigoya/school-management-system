# Enhanced Course Management Prompt

## Course Management APIs

### 1. Create Course API
- **Endpoint:** `POST /api/v1/courses`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "code": "MATH-101",
    "name": {
      "ENGLISH": "Basic Mathematics",
      "AMHARIC": "መሰረታዊ ሒሳብ",
      "AFAN_OROMO": "Herrega Bu'uraa"
    },
    "level": "1",
    "department": "Mathematics",
    "description": "Fundamental mathematics course covering arithmetic, basic algebra, and geometry.",
    "credits": 3.0,
    "duration": "3 months",
    "language": "ENGLISH",
    "programId": "d7e89f01-h2i3-4567-jklm-901234nopqrs",
    "teacherId": "e8f90g12-i3j4-5678-klmn-012345pqrstu"
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
      "code": "MATH-101",
      "name": {
        "ENGLISH": "Basic Mathematics",
        "AMHARIC": "መሰረታዊ ሒሳብ",
        "AFAN_OROMO": "Herrega Bu'uraa"
      },
      "level": "1",
      "department": "Mathematics",
      "description": "Fundamental mathematics course covering arithmetic, basic algebra, and geometry.",
      "credits": 3.0,
      "duration": "3 months",
      "language": "ENGLISH",
      "createdAt": "2023-07-05T09:30:00Z",
      "updatedAt": "2023-07-05T09:30:00Z",
      "programId": "d7e89f01-h2i3-4567-jklm-901234nopqrs",
      "program": {
        "id": "d7e89f01-h2i3-4567-jklm-901234nopqrs",
        "name": "Basic Education",
        "code": "BE-2023"
      },
      "teacherId": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
      "teacher": {
        "id": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
        "employeeId": "TCH-2023-005",
        "user": {
          "id": "g01h23i45-j6k7-8901-lmno-234567pqrstu",
          "email": "teacher1@prison-edu.org",
          "profile": {
            "firstName": "Robert",
            "lastName": "Smith"
          }
        }
      }
    }
  }
  ```

### 2. Get All Courses API
- **Endpoint:** `GET /api/v1/courses`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  search=Math
  level=1
  department=Mathematics
  language=ENGLISH
  programId=d7e89f01-h2i3-4567-jklm-901234nopqrs
  teacherId=e8f90g12-i3j4-5678-klmn-012345pqrstu
  page=1
  limit=10
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
        "code": "MATH-101",
        "name": {
          "ENGLISH": "Basic Mathematics"
        },
        "level": "1",
        "department": "Mathematics",
        "credits": 3.0,
        "duration": "3 months",
        "language": "ENGLISH",
        "programId": "d7e89f01-h2i3-4567-jklm-901234nopqrs",
        "program": {
          "name": "Basic Education",
          "code": "BE-2023"
        },
        "teacherId": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
        "teacher": {
          "employeeId": "TCH-2023-005",
          "user": {
            "profile": {
              "firstName": "Robert",
              "lastName": "Smith"
            }
          }
        }
      }
      // More courses...
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "limit": 10,
      "totalPages": 3
    }
  }
  ```

### 3. Get Course by ID API
- **Endpoint:** `GET /api/v1/courses/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Full course object with details
    }
  }
  ```

### 4. Update Course API
- **Endpoint:** `PUT /api/v1/courses/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "name": {
      "ENGLISH": "Fundamentals of Mathematics",
      "AMHARIC": "የሒሳብ መሰረታዊ ሃሳቦች",
      "AFAN_OROMO": "Bu'uura Herregaa"
    },
    "description": "Updated course description with expanded topics.",
    "credits": 4.0,
    "teacherId": "h01i23j45-k6l7-8901-mnop-234567qrstuv"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated course object
    }
  }
  ```

### 5. Delete Course API
- **Endpoint:** `DELETE /api/v1/courses/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Course deleted successfully"
  }
  ```

## Implementation Instructions

1. **Course Management Module Overview:**
   - Create a comprehensive course management system adapted for prison education
   - Implement multi-language support for course content
   - Design all components with Federal Prison Commission branding
   - Ensure appropriate security level considerations for courses
   - Create specialized UI elements for prison education contexts

2. **Course Catalog View:**
   - Design a visual course catalog with grid and list view options
   - Implement advanced filtering options (level, language, category)
   - Create detailed course card components with key information
   - Add visual indicators for security level requirements
   - Implement sorting and search functionality
   - Create user-specific views (admin sees all, teacher sees assigned, student sees available/enrolled)
   - Add waitlist indicators and enrollment status

3. **Course Detail Page:**
   - Design a comprehensive course detail page with sections:
     - Course overview and description
     - Syllabus and curriculum outline
     - Instructor information and contact options
     - Schedule and location information
     - Required materials list with availability status
     - Prerequisite courses and requirements
     - Security level requirements and restrictions
     - Student progress statistics (for teachers/admin)
   - Add enrollment capability for admin users
   - Create material access controls based on enrollment
   - Implement schedule visualization with security considerations
   - Add success metrics and completion rate statistics

4. **Course Creation/Edit Form:**
   - Create a multi-section course creation form:
     - Basic information (code, level, department)
     - Multi-language name and description fields
     - Teacher assignment with selection interface
     - Schedule configuration with facility considerations
     - Material requirements specification
     - Security clearance requirements
     - Capacity and enrollment limitations
   - Implement validation matching backend requirements
   - Add duplicate code detection
   - Create preview capability before submission
   - Implement autosave functionality for drafts

5. **Enrollment Management:**
   - Design an enrollment management interface for administrators
   - Create enrollment approval workflow with security checks
   - Implement capacity management with waitlisting
   - Add prerequisite verification system
   - Create security clearance validation checks
   - Implement conflict detection with sentence duration
   - Add prioritization tools for waitlisted students
   - Create bulk enrollment capabilities for administrators

6. **Course Materials Management:**
   - Design a secure document repository for course materials
   - Implement access controls based on enrollment status
   - Create content versioning system for materials
   - Add security classification for sensitive materials
   - Implement print permission management
   - Create offline access options for approved materials
   - Add usage tracking for educational resources

7. **Course Security Considerations:**
   - Implement security level checks for course access
   - Create visual indicators for security requirements
   - Add facility section awareness for scheduling
   - Implement material restrictions based on security level
   - Create special approval workflows for higher security courses
   - Add monitoring capabilities for sensitive courses

8. **Multi-language Support:**
   - Design interfaces to handle multi-language course content
   - Create language toggle for course descriptions
   - Implement language preference detection
   - Add translation status indicators for admin users
   - Create language-specific material organization
   - Implement properly localized scheduling information

9. **Performance and Analytics:**
   - Design course performance dashboards for teachers and admins
   - Create visualization of student progress within courses
   - Implement completion rate tracking and analysis
   - Add attendance correlation with performance
   - Create instructor effectiveness metrics
   - Implement learning outcome measurement tools 

the ui must be modern profectional and beautiful top of the time