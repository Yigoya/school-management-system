# Enhanced Teacher Management Prompt

## Teacher Management APIs

### 1. Create Teacher API
- **Endpoint:** `POST /api/v1/teachers`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "employeeId": "TCH-2023-042",
    "qualifications": ["M.Ed", "Special Education Certification"],
    "specializations": ["Mathematics", "Computer Science"],
    "securityClearance": "MEDIUM",
    "startDate": "2023-03-10",
    "maxClassLoad": 5,
    "notes": "Experienced in teaching within correctional facilities for 5+ years",
    "user": {
      "email": "sarah.johnson@fpc.gov",
      "password": "SecurePassword456!",
      "profile": { 
        "firstName": "Sarah",
        "lastName": "Johnson",
        "phone": "+1-555-234-5678",
        "address": {
          "street": "5678 Education Ave",
          "city": "Washington",
          "state": "DC",
          "zipCode": "20002",
          "country": "USA"
        }
      }
    }
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "tch-34567",
      "employeeId": "TCH-2023-042",
      "qualifications": ["M.Ed", "Special Education Certification"],
      "specializations": ["Mathematics", "Computer Science"],
      "securityClearance": "MEDIUM",
      "startDate": "2023-03-10",
      "maxClassLoad": 5,
      "notes": "Experienced in teaching within correctional facilities for 5+ years",
      "currentClassLoad": 0,
      "createdAt": "2023-07-12T16:30:00Z",
      "updatedAt": "2023-07-12T16:30:00Z",
      "userId": "usr-67890",
      "user": {
        "email": "sarah.johnson@fpc.gov",
        "profile": {
          "firstName": "Sarah",
          "lastName": "Johnson",
          "phone": "+1-555-234-5678",
          "photoUrl": null
        }
      },
      "facilities": []
    }
  }
  ```

### 2. Get Teachers API
- **Endpoint:** `GET /api/v1/teachers`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  specialization=Mathematics
  securityClearance=MEDIUM
  available=true
  search=Johnson
  facility=fac-12345
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "tch-34567",
        "employeeId": "TCH-2023-042",
        "qualifications": ["M.Ed", "Special Education Certification"],
        "specializations": ["Mathematics", "Computer Science"],
        "securityClearance": "MEDIUM",
        "currentClassLoad": 3,
        "maxClassLoad": 5,
        "userId": "usr-67890",
        "user": {
          "email": "sarah.johnson@fpc.gov",
          "profile": {
            "firstName": "Sarah",
            "lastName": "Johnson",
            "photoUrl": "/uploads/teachers/sarah-johnson.jpg"
          }
        },
        "facilities": [
          {
            "id": "fac-12345",
            "name": "Federal Correctional Institution - West"
          }
        ],
        "activeCourses": 3
      }
      // More teachers...
    ],
    "pagination": {
      "total": 38,
      "page": 1,
      "limit": 20,
      "totalPages": 2
    }
  }
  ```

### 3. Get Teacher by ID API
- **Endpoint:** `GET /api/v1/teachers/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Full teacher record
    }
  }
  ```

### 4. Update Teacher API
- **Endpoint:** `PUT /api/v1/teachers/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "qualifications": ["M.Ed", "Special Education Certification", "TEFL Certification"],
    "maxClassLoad": 6,
    "securityClearance": "HIGH",
    "facilities": ["fac-12345", "fac-67890"]
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated teacher record
    }
  }
  ```

### 5. Delete Teacher API
- **Endpoint:** `DELETE /api/v1/teachers/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Teacher removed successfully"
  }
  ```

### 6. Get Teacher Schedule API
- **Endpoint:** `GET /api/v1/teachers/{id}/schedule`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  startDate=2023-07-01
  endDate=2023-07-31
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "teacherId": "tch-34567",
      "name": "Sarah Johnson",
      "schedule": [
        {
          "date": "2023-07-03",
          "dayOfWeek": "Monday",
          "slots": [
            {
              "id": "slt-12345",
              "startTime": "09:00:00",
              "endTime": "10:30:00",
              "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
              "course": {
                "code": "MATH-101",
                "name": {
                  "ENGLISH": "Basic Mathematics"
                }
              },
              "facilityId": "fac-12345",
              "room": "Education Wing - Room 103",
              "securityLevel": "MEDIUM"
            },
            {
              "id": "slt-23456",
              "startTime": "13:00:00",
              "endTime": "14:30:00",
              "courseId": "g0h12i34-j5k6-7890-lmno-234567pqrstuv",
              "course": {
                "code": "CS-101",
                "name": {
                  "ENGLISH": "Introduction to Computing"
                }
              },
              "facilityId": "fac-12345",
              "room": "Computer Lab - Room A",
              "securityLevel": "MEDIUM"
            }
          ]
        }
        // More days...
      ]
    }
  }
  ```

### 7. Get Teacher Performance Metrics API
- **Endpoint:** `GET /api/v1/teachers/{id}/metrics`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  startDate=2023-01-01
  endDate=2023-06-30
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "teacherId": "tch-34567",
      "name": "Sarah Johnson",
      "performanceMetrics": {
        "coursesCompleted": 6,
        "studentsInstructed": 87,
        "averageCompletionRate": 89.2,
        "averageStudentScore": 78.5,
        "studentSatisfactionRate": 4.3,
        "incidentsReported": 1,
        "attendanceRate": 97.8,
        "materialsCreated": 24
      },
      "coursePerformance": [
        {
          "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
          "code": "MATH-101",
          "name": "Basic Mathematics",
          "completionRate": 92.0,
          "averageScore": 81.2,
          "satisfactionRate": 4.5
        },
        // More courses...
      ],
      "trend": [
        {
          "month": "2023-01",
          "studentsInstructed": 42,
          "averageCompletionRate": 87.0,
          "averageStudentScore": 76.8
        },
        {
          "month": "2023-02",
          "studentsInstructed": 45,
          "averageCompletionRate": 88.5,
          "averageStudentScore": 77.2
        },
        // More monthly trends...
      ]
    }
  }
  ```

### 8. Assign Course to Teacher API
- **Endpoint:** `POST /api/v1/teachers/{id}/courses`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "teacherId": "tch-34567",
      "courseId": "f9g01h23-j4k5-6789-lmno-123456qrstuv",
      "course": {
        "code": "MATH-101",
        "name": {
          "ENGLISH": "Basic Mathematics"
        }
      },
      "assigned": true,
      "assignedAt": "2023-07-12T17:00:00Z"
    }
  }
  ```

## Implementation Instructions

1. **Teacher Management Overview:**
   - Create a comprehensive teacher management system for prison education
   - Design interfaces with Federal Prison Commission branding
   - Implement security-clearance aware teacher access controls
   - Build interfaces for teacher onboarding, scheduling, and performance evaluation
   - Create specialized tools for correctional education instructors

2. **Teacher Directory and Profiles:**
   - Design teacher directory interfaces with:
     - Searchable, filterable teacher listings
     - Specialization and qualification highlights
     - Security clearance indicators
     - Facility assignments and availability
     - Course load and capacity visualization
     - Contact information with secure messaging
   - Create detailed teacher profile pages with:
     - Professional credentials and certifications
     - Security clearance documentation
     - Teaching history in correctional facilities
     - Performance metrics dashboard
     - Course assignment history
     - Student feedback summary
   - Implement profile photo management with security protocols
   - Add teacher availability calendar integration

3. **Teacher Onboarding and Training:**
   - Design onboarding workflow interfaces with:
     - New teacher registration and documentation
     - Specialized correctional education training assignment
     - Background check status monitoring
     - Security clearance application process
     - Facility-specific orientation tracking
     - Equipment and resource assignment
     - Mentor pairing with experienced correctional educators
   - Create training management tools:
     - Prison-specific teaching strategies modules
     - Security protocol training tracking
     - Continuing education for correctional teaching
     - De-escalation techniques certification
     - Student risk assessment training
   - Implement digital signature capabilities for documentation
   - Add automated reminder system for credential renewals

4. **Course Assignment and Scheduling:**
   - Design course assignment interfaces with:
     - Teacher-course matching based on qualifications
     - Security clearance validation for course levels
     - Workload balancing visualization
     - Facility and classroom allocation
     - Schedule conflict detection
     - Special needs student distribution
   - Create comprehensive scheduling tools:
     - Visual calendar-based scheduling
     - Facility lockdown-aware scheduling
     - Room and resource allocation
     - Security escort coordination
     - Student movement planning
     - Schedule change management
   - Implement schedule export and notification system
   - Add mobile-friendly schedule access and updates

5. **Teaching Resources Management:**
   - Design teaching resource interfaces with:
     - Security-approved educational materials library
     - Cleared digital content repository
     - Lesson plan development tools
     - Security-reviewed worksheet generators
     - Approved multimedia resource catalog
     - Alternative teaching materials for security restrictions
   - Create collaborative resource sharing platforms:
     - Peer-reviewed correctional education materials
     - Successful lesson plan exchange
     - Security-approved activity ideas
     - Behavior management strategies
     - Special needs adaptation techniques
   - Implement resource approval workflow
   - Add prison-specific teaching methodology guides

6. **Performance Evaluation:**
   - Design performance tracking interfaces with:
     - Student outcome metrics dashboard
     - Class management effectiveness measurement
     - Security incident involvement tracking
     - Student progress attribution
     - Peer and supervisor evaluation tools
     - Self-assessment capabilities
   - Create evaluation workflow tools:
     - Scheduled classroom observation system
     - Student feedback collection (with security filtering)
     - Performance improvement planning
     - Professional development recommendations
     - Merit recognition for exceptional teaching
   - Implement comparative performance analytics
   - Add rehabilitation impact assessment tools

7. **Security and Compliance Features:**
   - Implement teacher security measures:
     - Contraband prevention training tracking
     - Security protocol compliance monitoring
     - Incident reporting and response tools
     - Student risk assessment documentation
     - Emergency procedure knowledge verification
     - Facility access management
   - Create security incident dashboards:
     - Historical incident involvement tracking
     - Security risk assessment scores
     - Protocol adherence metrics
     - Behavior management effectiveness
   - Implement comprehensive audit logging system
   - Add automated security reminder mechanisms

8. **Educational Adaptation Tools:**
   - Design prison-specific teaching adaptation tools:
     - Security-level appropriate lesson planning
     - Resource limitation mitigation strategies
     - Behavioral management techniques
     - Motivation and engagement approaches
     - Post-release preparation integration
     - Rehabilitation-focused teaching methods
   - Create special needs management tools:
     - Learning disability accommodation planning
     - Language barrier mitigation strategies
     - Mental health consideration integration
     - Literacy development approaches
     - Anti-recidivism educational strategies
   - Implement progress tracking for rehabilitation goals
   - Add re-entry preparation educational frameworks 

the ui must be modern profectional and beautiful top of the time