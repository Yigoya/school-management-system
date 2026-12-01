# Enhanced Exams and Documents Management Prompt

## Exams Management APIs

### 1. Create Exam API
- **Endpoint:** `POST /api/v1/exams`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "title": "Mid-term Examination",
    "description": "Comprehensive exam covering arithmetic, algebra, and geometry concepts from weeks 1-6.",
    "type": "WRITTEN",
    "totalMarks": 100,
    "passingMarks": 60,
    "duration": 120,
    "scheduledAt": "2023-08-15T10:00:00Z",
    "instructions": "Answer all questions. Show your work for partial credit.",
    "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
    "invigilatorId": "e8f90g12-i3j4-5678-klmn-012345pqrstu"
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "exam-12345",
      "title": "Mid-term Examination",
      "description": "Comprehensive exam covering arithmetic, algebra, and geometry concepts from weeks 1-6.",
      "type": "WRITTEN",
      "totalMarks": 100,
      "passingMarks": 60,
      "duration": 120,
      "scheduledAt": "2023-08-15T10:00:00Z",
      "instructions": "Answer all questions. Show your work for partial credit.",
      "createdAt": "2023-07-20T14:00:00Z",
      "updatedAt": "2023-07-20T14:00:00Z",
      "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
      "course": {
        "code": "MATH-101",
        "name": {
          "ENGLISH": "Basic Mathematics"
        }
      },
      "invigilatorId": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
      "invigilator": {
        "employeeId": "TCH-2023-005",
        "user": {
          "profile": {
            "firstName": "Robert",
            "lastName": "Smith"
          }
        }
      }
    }
  }
  ```

### 2. Get Exams API
- **Endpoint:** `GET /api/v1/exams`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  courseId=f9g01h23-j4k5-6789-lmno-123456qrstuv
  invigilatorId=e8f90g12-i3j4-5678-klmn-012345pqrstu
  type=WRITTEN
  scheduledFrom=2023-08-01
  scheduledTo=2023-08-31
  page=1
  limit=10
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "exam-12345",
        "title": "Mid-term Examination",
        "type": "WRITTEN",
        "totalMarks": 100,
        "passingMarks": 60,
        "duration": 120,
        "scheduledAt": "2023-08-15T10:00:00Z",
        "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
        "course": {
          "code": "MATH-101",
          "name": {
            "ENGLISH": "Basic Mathematics"
          }
        },
        "invigilatorId": "e8f90g12-i3j4-5678-klmn-012345pqrstu"
      }
      // More exams...
    ],
    "pagination": {
      "total": 8,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
  ```

### 3. Get Exam Results API
- **Endpoint:** `GET /api/v1/exams/{id}/results`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "examId": "exam-12345",
      "title": "Mid-term Examination",
      "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
      "course": {
        "code": "MATH-101",
        "name": {
          "ENGLISH": "Basic Mathematics"
        }
      },
      "stats": {
        "totalStudents": 25,
        "attempted": 24,
        "passed": 20,
        "failed": 4,
        "highest": 95,
        "lowest": 38,
        "average": 76.5,
        "passingRate": 83.3
      },
      "results": [
        {
          "id": "res-67890",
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
          "marks": 85,
          "status": "PASS",
          "feedback": "Good understanding of concepts. Work on problem solving speed."
        }
        // More results...
      ]
    }
  }
  ```

### 4. Create Exam Result API
- **Endpoint:** `POST /api/v1/exams/{id}/results`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
    "marks": 85,
    "feedback": "Good understanding of concepts. Work on problem solving speed."
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "res-67890",
      "examId": "exam-12345",
      "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
      "marks": 85,
      "status": "PASS",
      "feedback": "Good understanding of concepts. Work on problem solving speed.",
      "createdAt": "2023-08-16T15:30:00Z",
      "updatedAt": "2023-08-16T15:30:00Z"
    }
  }
  ```

## Documents Management APIs

### 1. Upload Document API
- **Endpoint:** `POST /api/v1/documents`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body (multipart/form-data):**
  ```
  title: Mathematics Study Materials
  description: Collection of practice problems and solutions for basic algebra
  file: [binary file data]
  isPublic: false
  tags: math,algebra,practice
  courseId: f9g01h23-j4k5-6789-lmno-123456qrstuv
  studentId: optional-student-id
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "doc-12345",
      "title": "Mathematics Study Materials",
      "description": "Collection of practice problems and solutions for basic algebra",
      "fileUrl": "/uploads/documents/mathematics-study-materials.pdf",
      "fileType": "application/pdf",
      "fileSize": 2048576,
      "isPublic": false,
      "tags": ["math", "algebra", "practice"],
      "createdAt": "2023-07-20T14:30:00Z",
      "updatedAt": "2023-07-20T14:30:00Z",
      "uploadedById": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
      "uploader": {
        "role": "TEACHER",
        "user": {
          "profile": {
            "firstName": "Robert",
            "lastName": "Smith"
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
  }
  ```

### 2. Get Documents API
- **Endpoint:** `GET /api/v1/documents`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  search=practice
  uploadedById=e8f90g12-i3j4-5678-klmn-012345pqrstu
  courseId=f9g01h23-j4k5-6789-lmno-123456qrstuv
  studentId=b5c67d89-f1e2-3456-ghij-789012klmnop
  fileType=application/pdf
  isPublic=false
  tags=math,algebra
  page=1
  limit=10
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "doc-12345",
        "title": "Mathematics Study Materials",
        "description": "Collection of practice problems and solutions for basic algebra",
        "fileUrl": "/uploads/documents/mathematics-study-materials.pdf",
        "fileType": "application/pdf",
        "fileSize": 2048576,
        "isPublic": false,
        "tags": ["math", "algebra", "practice"],
        "createdAt": "2023-07-20T14:30:00Z",
        "uploadedById": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
        "uploader": {
          "role": "TEACHER"
        },
        "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv"
      }
      // More documents...
    ],
    "pagination": {
      "total": 15,
      "page": 1,
      "limit": 10,
      "totalPages": 2
    }
  }
  ```

### 3. Download Document API
- **Endpoint:** `GET /api/v1/documents/{id}/download`
- **Headers:** Authorization: Bearer {accessToken}
- **Response:** Binary file data with appropriate Content-Type header

### 4. Update Document API
- **Endpoint:** `PUT /api/v1/documents/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "title": "Updated: Algebra Practice Problems",
    "description": "Updated collection with additional practice problems",
    "isPublic": true,
    "tags": ["math", "algebra", "practice", "homework"]
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated document object
    }
  }
  ```

### 5. Delete Document API
- **Endpoint:** `DELETE /api/v1/documents/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Document deleted successfully"
  }
  ```

## Implementation Instructions

1. **Exams Management Overview:**
   - Create a comprehensive exam management system for prison education context
   - Design interfaces with Federal Prison Commission branding
   - Implement security-aware exam administration
   - Build interfaces for exam creation, scheduling, and results tracking
   - Create role-specific exam access controls

2. **Exam Creation and Management:**
   - Design exam creation interfaces for teachers with:
     - Exam details configuration (title, type, duration, marks)
     - Security-level appropriate content settings
     - Scheduling functionality with facility considerations
     - Instructions and materials specification
     - Invigilator assignment
     - Room/location configuration
   - Create exam template library for common assessments
   - Implement exam content security features
   - Add exam approval workflow for sensitive content
   - Create exam duplication and modification tools

3. **Exam Scheduling and Administration:**
   - Design exam scheduling interfaces with:
     - Facility-aware room allocation
     - Security level validation
     - Conflict detection with other activities
     - Invigilator availability checking
     - Special accommodation management
     - Security staffing coordination
   - Create exam day administration tools:
     - Attendance tracking for examinees
     - Seating arrangement generator
     - Security incident reporting
     - Time management tools
     - Accommodation implementation tracking
   - Implement emergency protocols for exam interruptions
   - Add rescheduling tools for security incidents

4. **Exam Results Management:**
   - Design results entry interfaces with:
     - Individual and batch grade entry
     - Answer sheet scanning capability (where appropriate)
     - Performance analysis tools
     - Automatic grade calculation
     - Feedback template system
     - Pass/fail determination
   - Create results publication workflow:
     - Approval process for results release
     - Privacy-aware publishing options
     - Customizable results notifications
     - Appeal/review request handling
   - Implement performance analysis dashboards
   - Add comparative analysis with previous assessments

5. **Document Management Overview:**
   - Create a secure document repository system for prison education
   - Design interfaces with Federal Prison Commission branding
   - Implement security-level aware document access controls
   - Build interfaces for document upload, organization, and access
   - Create document usage tracking and analytics

6. **Document Upload and Organization:**
   - Design document upload interfaces with:
     - File selection and metadata entry
     - Security classification assignment
     - Access permission configuration
     - Course/student association
     - Tag and category management
     - Version control options
   - Create batch upload capabilities for multiple documents
   - Implement file validation and virus scanning
   - Add automatic metadata extraction
   - Create folder/collection organization system

7. **Document Access and Viewing:**
   - Design document library interfaces with:
     - Filterable, searchable document catalog
     - Security-level appropriate access controls
     - In-app document preview for common formats
     - Download controls based on permissions
     - Printing authorization workflow
     - Usage tracking system
   - Create specialized views:
     - Course-specific material libraries
     - Student-specific document collections
     - Reference material repositories
     - Educational resource catalogs
   - Implement offline access capabilities for approved materials
   - Add document recommendation system based on curriculum

8. **Security and Monitoring Features:**
   - Implement document security features:
     - Watermarking for sensitive materials
     - Document access audit logging
     - Download and print restrictions
     - Content filtering and redaction
     - Automatic security classification
     - Usage monitoring and alerts
   - Create exam security measures:
     - Exam material protection protocols
     - Anti-cheating features for digital exams
     - Results confidentiality controls
     - Security classification for sensitive exams
     - Secure printing protocols for exam papers
   - Implement comprehensive activity logging
   - Add security incident reporting and response 

the ui must be modern profectional and beautiful top of the time