# Enhanced Staff Management Prompt

## Staff Management APIs

### 1. Create Staff Member API
- **Endpoint:** `POST /api/v1/staff`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "employeeId": "STF-2023-015",
    "role": "ADMIN",
    "securityClearance": "HIGH",
    "department": "EDUCATION",
    "position": "Education Program Manager",
    "startDate": "2023-02-15",
    "user": {
      "email": "james.wilson@fpc.gov",
      "password": "SecurePassword123!",
      "profile": {
        "firstName": "James",
        "lastName": "Wilson",
        "phone": "+1-555-123-4567",
        "address": {
          "street": "1234 Federal Way",
          "city": "Washington",
          "state": "DC",
          "zipCode": "20001",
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
      "id": "stf-78901",
      "employeeId": "STF-2023-015",
      "role": "ADMIN",
      "securityClearance": "HIGH",
      "department": "EDUCATION",
      "position": "Education Program Manager",
      "startDate": "2023-02-15",
      "createdAt": "2023-07-12T15:30:00Z",
      "updatedAt": "2023-07-12T15:30:00Z",
      "userId": "usr-56789",
      "user": {
        "email": "james.wilson@fpc.gov",
        "profile": {
          "firstName": "James",
          "lastName": "Wilson",
          "phone": "+1-555-123-4567",
          "photoUrl": null
        }
      },
      "facilities": []
    }
  }
  ```

### 2. Get Staff Members API
- **Endpoint:** `GET /api/v1/staff`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  role=ADMIN
  department=EDUCATION
  securityClearance=HIGH
  search=Wilson
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "stf-78901",
        "employeeId": "STF-2023-015",
        "role": "ADMIN",
        "securityClearance": "HIGH",
        "department": "EDUCATION",
        "position": "Education Program Manager",
        "startDate": "2023-02-15",
        "userId": "usr-56789",
        "user": {
          "email": "james.wilson@fpc.gov",
          "profile": {
            "firstName": "James",
            "lastName": "Wilson",
            "photoUrl": "/uploads/staff/james-wilson.jpg"
          }
        },
        "facilities": [
          {
            "id": "fac-12345",
            "name": "Federal Correctional Institution - West"
          }
        ]
      }
      // More staff members...
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20,
      "totalPages": 3
    }
  }
  ```

### 3. Get Staff Member by ID API
- **Endpoint:** `GET /api/v1/staff/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Full staff member record
    }
  }
  ```

### 4. Update Staff Member API
- **Endpoint:** `PUT /api/v1/staff/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "position": "Senior Education Program Manager",
    "securityClearance": "TOP",
    "facilities": ["fac-12345", "fac-67890"]
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated staff member record
    }
  }
  ```

### 5. Delete Staff Member API
- **Endpoint:** `DELETE /api/v1/staff/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Staff member removed successfully"
  }
  ```

### 6. Assign Facility API
- **Endpoint:** `POST /api/v1/staff/{id}/facilities`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "facilityIds": ["fac-12345", "fac-67890"]
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "staffId": "stf-78901",
      "facilities": [
        {
          "id": "fac-12345",
          "name": "Federal Correctional Institution - West"
        },
        {
          "id": "fac-67890",
          "name": "Federal Correctional Institution - East"
        }
      ]
    }
  }
  ```

### 7. Get Staff Performance Metrics API
- **Endpoint:** `GET /api/v1/staff/{id}/metrics`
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
      "staffId": "stf-78901",
      "employeeId": "STF-2023-015",
      "name": "James Wilson",
      "position": "Senior Education Program Manager",
      "performanceMetrics": {
        "programsManaged": 5,
        "studentsSupervised": 120,
        "courseCompletionRate": 87.5,
        "averageStudentSatisfaction": 4.2,
        "incidentRate": 0.2,
        "documentsProcessed": 145,
        "trainingHoursCompleted": 24
      },
      "activityBreakdown": {
        "programDevelopment": 25,
        "studentConsultation": 30,
        "facilityCoordination": 20,
        "administrativeTasks": 15,
        "trainingAndDevelopment": 10
      },
      "trend": [
        {
          "month": "2023-01",
          "studentsSupervised": 110,
          "courseCompletionRate": 85.0
        },
        {
          "month": "2023-02",
          "studentsSupervised": 115,
          "courseCompletionRate": 86.0
        },
        // More monthly trends...
      ]
    }
  }
  ```

## Implementation Instructions

1. **Staff Management Overview:**
   - Create a comprehensive staff management system for prison education administration
   - Design interfaces with Federal Prison Commission branding
   - Implement security-clearance aware staff access controls
   - Build interfaces for staff onboarding, management, and performance tracking
   - Create role-based workflow tools for different staff positions

2. **Staff Directory and Profiles:**
   - Design staff directory interfaces with:
     - Searchable, filterable staff listings
     - Department and role groupings
     - Security clearance indicators
     - Contact information with secure messaging
     - Facility assignments and schedules
     - Expertise and qualification highlights
   - Create detailed staff profile pages with:
     - Professional credentials and certifications
     - Security clearance documentation
     - Assignment history
     - Performance metrics dashboard
     - Training completion record
     - Incident report history
   - Implement profile photo management with security protocols
   - Add staff availability calendar integration

3. **Staff Onboarding and Training:**
   - Design onboarding workflow interfaces with:
     - New staff registration and documentation
     - Required training assignment and tracking
     - Background check status monitoring
     - Security clearance application process
     - Policy acknowledgment signing
     - Equipment and resource assignment
     - Mentor pairing functionality
   - Create training management tools:
     - Required vs. completed training dashboard
     - Certification expiration tracking
     - Continuing education opportunities
     - Training performance assessments
     - Security protocol refresher scheduling
   - Implement digital signature capabilities for documentation
   - Add automated reminder system for credential renewals

4. **Staff Scheduling and Assignment:**
   - Design scheduling interfaces with:
     - Facility and program assignment management
     - Shift planning and rotation tools
     - Leave request and approval workflow
     - Substitute staff management
     - Emergency contact protocols
     - Conflict detection and resolution
   - Create workload management dashboards:
     - Student-to-staff ratio monitoring
     - Program responsibility visualization
     - Task and deliverable tracking
     - Inter-department collaboration tools
   - Implement schedule export and notification system
   - Add mobile-friendly schedule access and updates

5. **Performance Management:**
   - Design performance tracking interfaces with:
     - Key performance indicator dashboards
     - Goal setting and achievement tracking
     - Student outcome correlation analysis
     - Incident involvement monitoring
     - Feedback collection and analysis
     - Professional development planning
   - Create evaluation workflow tools:
     - Scheduled performance review system
     - Self-assessment capabilities
     - Peer and supervisor evaluation forms
     - Improvement plan development and tracking
     - Merit recognition and advancement recommendations
   - Implement comparative performance analytics
   - Add continuous feedback collection mechanisms

6. **Security and Compliance Features:**
   - Implement staff security measures:
     - Clearance level-based access control
     - Credential verification system
     - Incident reporting and investigation tools
     - Compliance training tracking
     - Policy violation management
     - Contraband prevention protocols
   - Create compliance monitoring dashboards:
     - Required vs. completed training status
     - Procedure adherence metrics
     - Documentation completion rates
     - Security protocol knowledge assessment
   - Implement comprehensive audit logging system
   - Add automated compliance alert mechanisms

7. **Communication and Collaboration:**
   - Design staff communication tools:
     - Secure internal messaging system
     - Department and team collaboration spaces
     - Document sharing with security controls
     - Announcement and bulletin board system
     - Emergency notification capabilities
     - Cross-facility coordination tools
   - Create meeting management features:
     - Scheduling with availability checking
     - Agenda creation and distribution
     - Minutes and action item tracking
     - Virtual meeting integration
   - Implement decision-making and approval workflows
   - Add knowledge base for policy and procedure references

8. **Reporting and Analytics:**
   - Design comprehensive staff analytics with:
     - Department performance dashboards
     - Staff efficiency and effectiveness metrics
     - Program impact attribution
     - Resource utilization analysis
     - Turnover and retention tracking
     - Cost and budget implications
   - Create customizable report templates:
     - Staff performance summaries
     - Department productivity reports
     - Training compliance documentation
     - Security incident analyses
     - Resource allocation justifications
   - Implement trend analysis and forecasting tools
   - Add automated report generation and distribution 
  
the ui must be modern profectional and beautiful top of the time