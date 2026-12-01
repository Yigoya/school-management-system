# Enhanced Grades Management Prompt

## Grades Management APIs

### 1. Create Grade API
- **Endpoint:** `POST /api/v1/grades`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "value": 85,
    "outOf": 100,
    "type": "EXAM",
    "feedback": "Good understanding of the concepts, but needs improvement in problem-solving.",
    "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
    "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
    "examId": "exam-12345"
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "grd-67890",
      "value": 85,
      "outOf": 100,
      "percentage": 85.0,
      "type": "EXAM",
      "feedback": "Good understanding of the concepts, but needs improvement in problem-solving.",
      "createdAt": "2023-07-15T14:30:00Z",
      "updatedAt": "2023-07-15T14:30:00Z",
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
      "teacherId": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
      "examId": "exam-12345",
      "exam": {
        "title": "Mid-term Exam",
        "type": "WRITTEN"
      }
    }
  }
  ```

### 2. Batch Create Grades API
- **Endpoint:** `POST /api/v1/grades/batch`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
    "examId": "exam-12345",
    "type": "EXAM",
    "outOf": 100,
    "grades": [
      {
        "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
        "value": 85,
        "feedback": "Good work!"
      },
      {
        "studentId": "c6d78e90-f2g3-4567-hijk-890123lmnopq",
        "value": 72,
        "feedback": "Needs improvement in algebra."
      },
      {
        "studentId": "d7e89f01-g3h4-5678-ijkl-901234mnopqr",
        "value": 91,
        "feedback": "Excellent understanding of concepts."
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
      "examId": "exam-12345",
      "type": "EXAM"
    }
  }
  ```

### 3. Get Grades API
- **Endpoint:** `GET /api/v1/grades`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  studentId=b5c67d89-f1e2-3456-ghij-789012klmnop
  courseId=f9g01h23-j4k5-6789-lmno-123456qrstuv
  examId=exam-12345
  type=EXAM
  minValue=70
  maxValue=100
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "grd-67890",
        "value": 85,
        "outOf": 100,
        "percentage": 85.0,
        "type": "EXAM",
        "feedback": "Good understanding of the concepts...",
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
        },
        "examId": "exam-12345",
        "exam": {
          "title": "Mid-term Exam"
        }
      }
      // More grade records...
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20,
      "totalPages": 3
    }
  }
  ```

### 4. Get Grade by ID API
- **Endpoint:** `GET /api/v1/grades/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Full grade record
    }
  }
  ```

### 5. Update Grade API
- **Endpoint:** `PUT /api/v1/grades/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "value": 87,
    "feedback": "Updated: Good work with improved problem-solving approach."
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated grade record
    }
  }
  ```

### 6. Delete Grade API
- **Endpoint:** `DELETE /api/v1/grades/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Grade deleted successfully"
  }
  ```

### 7. Get Student Grade Report API
- **Endpoint:** `GET /api/v1/grades/reports/student/{studentId}`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  courseId=f9g01h23-j4k5-6789-lmno-123456qrstuv
  semester=1
  includeDetails=true
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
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
      "semester": 1,
      "overallAverage": 82.5,
      "courseGrades": [
        {
          "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
          "code": "MATH-101",
          "name": "Basic Mathematics",
          "average": 85.0,
          "bestGrade": 92.0,
          "worstGrade": 78.0,
          "grades": [
            {
              "id": "grd-67890",
              "type": "EXAM",
              "title": "Mid-term Exam",
              "value": 85,
              "outOf": 100,
              "percentage": 85.0,
              "date": "2023-07-15T14:30:00Z"
            },
            // More grades for this course...
          ]
        },
        // More courses...
      ],
      "gradeDistribution": {
        "90-100": 2,
        "80-89": 5,
        "70-79": 3,
        "60-69": 1,
        "0-59": 0
      },
      "trend": [
        {
          "date": "2023-03",
          "average": 79.5
        },
        {
          "date": "2023-04",
          "average": 81.0
        },
        {
          "date": "2023-05",
          "average": 82.5
        },
        {
          "date": "2023-06",
          "average": 83.0
        },
        {
          "date": "2023-07",
          "average": 85.0
        }
      ]
    }
  }
  ```

### 8. Get Course Grade Report API
- **Endpoint:** `GET /api/v1/grades/reports/course/{courseId}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
      "code": "MATH-101",
      "name": "Basic Mathematics",
      "teacherId": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
      "totalStudents": 25,
      "classAverage": 79.3,
      "highestAverage": 95.0,
      "lowestAverage": 62.0,
      "gradeDistribution": {
        "90-100": 3,
        "80-89": 8,
        "70-79": 9,
        "60-69": 3,
        "0-59": 2
      },
      "assessmentAverages": [
        {
          "id": "exam-12345",
          "title": "Mid-term Exam",
          "type": "EXAM",
          "average": 78.5,
          "highest": 95,
          "lowest": 58
        },
        // More assessments...
      ],
      "studentPerformance": [
        {
          "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
          "name": "John Doe",
          "average": 85.0,
          "attendanceRate": 95.0,
          "trend": [85, 82, 88, 85]
        },
        // More students (limited data for privacy)...
      ]
    }
  }
  ```

## Implementation Instructions

1. **Grades Management Overview:**
   - Create a comprehensive grading system adapted for prison education context
   - Design interfaces with Federal Prison Commission branding
   - Implement security-aware grade management
   - Build interfaces for individual and batch grade entry
   - Create grade visibility controls based on user roles

2. **Grade Entry Interface:**
   - Design a teacher-focused grade entry interface with:
     - Class roster view with student photos and quick grade entry
     - Batch grade import from Excel/CSV files
     - Individual detailed grade entry with feedback options
     - Rubric-based grading capability
     - Grade calculation assistance
     - Auto-save functionality for draft grades
     - Validation to prevent entry errors
   - Create optimized mobile view for grade entry
   - Implement grade change approval workflow
   - Add comment/feedback templates for common responses
   - Create grade entry suggestions based on past performance

3. **Grade Viewing Interface:**
   - Design role-specific grade viewing interfaces:
     - **Student View:** 
       - Personal grades only
       - Progress visualization
       - Comparison to class average (anonymized)
       - Feedback display with improvement suggestions
       - Trend analysis of personal performance
     - **Teacher View:**
       - Class-wide grade overviews
       - Individual student grade details
       - Grade distribution visualizations
       - Performance tracking across assessments
       - At-risk student identification
     - **Admin View:**
       - Program-wide grade statistics
       - Cross-course performance comparisons
       - Security-level performance correlations
       - Rehabilitation outcome correlations
   - Implement appropriate data masking based on roles
   - Create printable grade reports for different purposes

4. **Grade Analysis and Visualization:**
   - Design analytical grade dashboards with:
     - Grade distribution charts (histograms, box plots)
     - Performance trends over time (line charts)
     - Student/class comparison visualizations
     - Subject area strength/weakness analysis
     - Security level impact visualizations
     - Rehabilitation correlation analysis
   - Create interactive drill-down capabilities
   - Implement grade forecasting based on trends
   - Add benchmark comparisons to standards
   - Create learning outcome achievement tracking

5. **Reporting System:**
   - Design comprehensive grade reports for:
     - Individual student transcripts
     - Course performance summaries
     - Teacher effectiveness analysis
     - Program outcome evaluations
     - Parole board educational assessments
     - Rehabilitation progress documentation
   - Create customizable report templates
   - Implement batch report generation
   - Add scheduled report delivery options
   - Create export capabilities (PDF, Excel, CSV)

6. **Grade Security Features:**
   - Implement grade security measures:
     - Grade change audit logging
     - Approval workflow for substantial changes
     - Grade visibility restrictions
     - Privacy protections for sensitive data
     - Role-based access controls
   - Create grade verification processes
   - Implement grade challenge handling
   - Add data masking for sensitive contexts
   - Create grade history preservation

7. **Integration with Other Modules:**
   - Design seamless integration with:
     - Student profiles and records
     - Course management system
     - Attendance tracking
     - Exam and assessment creation
     - Rehabilitation progress tracking
     - Release planning tools
   - Implement grade-based notifications
   - Create achievement recognition system
   - Add automatic GPA calculations
   - Implement education goal tracking based on grades

8. **Rehabilitation and Parole Considerations:**
   - Design specialized grade features for prison context:
     - Educational achievement documentation for parole
     - Skill acquisition tracking for post-release planning
     - Behavior correlation with academic performance
     - Program effectiveness measurements
     - Recidivism risk reduction indicators
   - Create rehabilitation progress snapshots
   - Implement skill readiness assessments
   - Add employment readiness indicators
   - Create educational continuity recommendations 

the ui must be modern profectional and beautiful top of the time