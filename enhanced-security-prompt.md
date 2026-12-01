# Enhanced Security Management Prompt

## Security Management APIs

### 1. Create Security Incident API
- **Endpoint:** `POST /api/v1/security/incidents`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "title": "Unauthorized Materials in Classroom",
    "type": "CONTRABAND",
    "severity": "MEDIUM",
    "status": "REPORTED",
    "location": {
      "facilityId": "fac-12345",
      "building": "Education Wing",
      "room": "Computer Lab - Room A",
      "area": "Back row workstations"
    },
    "occurredAt": "2023-07-15T14:20:00Z",
    "description": "Unauthorized printed materials discovered during routine inspection after computer class",
    "involvedPersons": [
      {
        "personId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
        "personType": "STUDENT",
        "role": "SUSPECT"
      }
    ],
    "witnesses": [
      {
        "personId": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
        "personType": "TEACHER"
      }
    ],
    "immediateActions": "Materials confiscated and logged. Student returned to housing unit.",
    "courseId": "g0h12i34-j5k6-7890-lmno-234567pqrstuv"
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "inc-12345",
      "referenceNumber": "SEC-2023-0157",
      "title": "Unauthorized Materials in Classroom",
      "type": "CONTRABAND",
      "severity": "MEDIUM",
      "status": "REPORTED",
      "location": {
        "facilityId": "fac-12345",
        "facilityName": "Federal Correctional Institution - East",
        "building": "Education Wing",
        "room": "Computer Lab - Room A",
        "area": "Back row workstations"
      },
      "occurredAt": "2023-07-15T14:20:00Z",
      "reportedAt": "2023-07-15T14:45:00Z",
      "reportedById": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
      "reporter": {
        "name": "Robert Smith",
        "role": "TEACHER"
      },
      "description": "Unauthorized printed materials discovered during routine inspection after computer class",
      "involvedPersons": [
        {
          "personId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
          "personType": "STUDENT",
          "name": "John Doe",
          "role": "SUSPECT"
        }
      ],
      "witnesses": [
        {
          "personId": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
          "personType": "TEACHER",
          "name": "Robert Smith"
        }
      ],
      "immediateActions": "Materials confiscated and logged. Student returned to housing unit.",
      "courseId": "g0h12i34-j5k6-7890-lmno-234567pqrstuv",
      "course": {
        "code": "CS-101",
        "name": {
          "ENGLISH": "Introduction to Computing"
        }
      },
      "updatedAt": "2023-07-15T14:45:00Z"
    }
  }
  ```

### 2. Get Security Incidents API
- **Endpoint:** `GET /api/v1/security/incidents`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  facilityId=fac-12345
  type=CONTRABAND
  severity=MEDIUM
  status=REPORTED
  startDate=2023-07-01
  endDate=2023-07-31
  involvedPersonId=b5c67d89-f1e2-3456-ghij-789012klmnop
  courseId=g0h12i34-j5k6-7890-lmno-234567pqrstuv
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "inc-12345",
        "referenceNumber": "SEC-2023-0157",
        "title": "Unauthorized Materials in Classroom",
        "type": "CONTRABAND",
        "severity": "MEDIUM",
        "status": "REPORTED",
        "location": {
          "facilityId": "fac-12345",
          "facilityName": "Federal Correctional Institution - East"
        },
        "occurredAt": "2023-07-15T14:20:00Z",
        "reportedById": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
        "involvedPersonCount": 1,
        "courseId": "g0h12i34-j5k6-7890-lmno-234567pqrstuv"
      }
      // More incidents...
    ],
    "pagination": {
      "total": 12,
      "page": 1,
      "limit": 20,
      "totalPages": 1
    }
  }
  ```

### 3. Update Security Incident API
- **Endpoint:** `PUT /api/v1/security/incidents/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "status": "INVESTIGATED",
    "investigationFindings": "Student admitted to bringing unauthorized printouts from housing unit library. No evidence of malicious intent.",
    "recommendedActions": [
      {
        "type": "RESTRICTED_ACCESS",
        "description": "Restrict computer lab access for 2 weeks",
        "durationDays": 14,
        "appliedTo": "b5c67d89-f1e2-3456-ghij-789012klmnop"
      },
      {
        "type": "EDUCATION",
        "description": "Mandatory review of computer lab policies",
        "appliedTo": "b5c67d89-f1e2-3456-ghij-789012klmnop"
      }
    ]
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated incident record
    }
  }
  ```

### 4. Get Student Security Profile API
- **Endpoint:** `GET /api/v1/security/profiles/student/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
      "registrationId": "STU-2023-001",
      "name": "John Doe",
      "securityClassification": "MEDIUM",
      "riskLevel": "MODERATE",
      "currentRestrictions": [
        {
          "type": "RESTRICTED_ACCESS",
          "description": "Restricted computer lab access",
          "startDate": "2023-07-16T00:00:00Z",
          "endDate": "2023-07-30T00:00:00Z",
          "status": "ACTIVE",
          "issuedBy": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
          "issuedByName": "Robert Smith",
          "relatedIncidentId": "inc-12345"
        }
      ],
      "incidentHistory": {
        "total": 2,
        "last12Months": 2,
        "byType": {
          "CONTRABAND": 1,
          "BEHAVIORAL": 1
        },
        "bySeverity": {
          "LOW": 1,
          "MEDIUM": 1
        }
      },
      "securityNotes": [
        {
          "id": "note-23456",
          "createdAt": "2023-06-10T09:15:00Z",
          "createdBy": "Officer M. Johnson",
          "note": "Student has shown improved behavior in educational settings",
          "visibility": "EDUCATION_STAFF"
        }
      ],
      "specialConsiderations": [
        {
          "type": "SEPARATED_FROM",
          "description": "Must be separated from Student ID: STU-2023-042",
          "status": "ACTIVE"
        }
      ],
      "movementAuthorizations": {
        "educationWing": "APPROVED",
        "computerLab": "RESTRICTED",
        "library": "APPROVED_WITH_SUPERVISION"
      }
    }
  }
  ```

### 5. Update Security Classification API
- **Endpoint:** `PUT /api/v1/security/classifications/student/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "securityClassification": "LOW",
    "riskLevel": "LOW",
    "justification": "Consistent good behavior, completion of required programs, and no security incidents for past 6 months",
    "reviewedBy": "sec-67890",
    "effectiveDate": "2023-08-01T00:00:00Z"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
      "previousClassification": "MEDIUM",
      "newClassification": "LOW",
      "previousRiskLevel": "MODERATE",
      "newRiskLevel": "LOW",
      "effectiveDate": "2023-08-01T00:00:00Z",
      "reviewedBy": "sec-67890",
      "reviewer": {
        "name": "Michael Wilson",
        "role": "SECURITY_OFFICER"
      },
      "justification": "Consistent good behavior, completion of required programs, and no security incidents for past 6 months",
      "impactedAccess": [
        {
          "area": "VOCATIONAL_WORKSHOP",
          "previousAccess": "RESTRICTED",
          "newAccess": "APPROVED"
        },
        {
          "area": "COMPUTER_LAB",
          "previousAccess": "RESTRICTED",
          "newAccess": "APPROVED_WITH_SUPERVISION"
        }
      ]
    }
  }
  ```

### 6. Add Security Restriction API
- **Endpoint:** `POST /api/v1/security/restrictions`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "personId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
    "personType": "STUDENT",
    "type": "RESTRICTED_ACCESS",
    "description": "No access to library materials without supervision",
    "startDate": "2023-07-16T00:00:00Z",
    "endDate": "2023-08-16T00:00:00Z",
    "reason": "Recent violation of library materials policy",
    "relatedIncidentId": "inc-45678"
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "rest-34567",
      "personId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
      "personType": "STUDENT",
      "personName": "John Doe",
      "type": "RESTRICTED_ACCESS",
      "description": "No access to library materials without supervision",
      "startDate": "2023-07-16T00:00:00Z",
      "endDate": "2023-08-16T00:00:00Z",
      "status": "PENDING",
      "reason": "Recent violation of library materials policy",
      "issuedById": "e8f90g12-i3j4-5678-klmn-012345pqrstu",
      "issuedByName": "Robert Smith",
      "createdAt": "2023-07-15T15:30:00Z",
      "updatedAt": "2023-07-15T15:30:00Z",
      "relatedIncidentId": "inc-45678"
    }
  }
  ```

### 7. Get Facility Security Status API
- **Endpoint:** `GET /api/v1/security/facilities/{id}/status`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "facilityId": "fac-12345",
      "name": "Federal Correctional Institution - East",
      "currentStatus": {
        "securityLevel": "NORMAL",
        "lockdownStatus": "NONE",
        "lastUpdated": "2023-07-15T08:00:00Z",
        "updatedBy": "Security Command Center"
      },
      "areaRestrictions": [
        {
          "areaId": "area-12345",
          "name": "North Recreation Yard",
          "status": "CLOSED",
          "reason": "Scheduled maintenance",
          "startTime": "2023-07-15T08:00:00Z",
          "endTime": "2023-07-15T16:00:00Z"
        }
      ],
      "movementStatus": {
        "educationFacilities": "NORMAL",
        "recreationAreas": "RESTRICTED",
        "housingUnits": "NORMAL",
        "visitingAreas": "NORMAL",
        "administrativeAreas": "NORMAL"
      },
      "incidentStatistics": {
        "last24Hours": 1,
        "last7Days": 3,
        "activeInvestigations": 2
      },
      "upcomingEvents": [
        {
          "type": "SECURITY_DRILL",
          "name": "Emergency Response Exercise",
          "scheduledTime": "2023-07-20T10:00:00Z",
          "impactedAreas": ["EDUCATION_WING", "ADMINISTRATIVE_OFFICES"],
          "expectedDuration": 120
        }
      ]
    }
  }
  ```

### 8. Update Facility Security Status API
- **Endpoint:** `PUT /api/v1/security/facilities/{id}/status`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "securityLevel": "ELEVATED",
    "lockdownStatus": "PARTIAL",
    "movementStatus": {
      "educationFacilities": "RESTRICTED",
      "recreationAreas": "CLOSED",
      "housingUnits": "CONTROLLED",
      "visitingAreas": "CLOSED",
      "administrativeAreas": "RESTRICTED"
    },
    "reason": "Security incident in housing unit requires elevated security measures",
    "estimatedDuration": 240,
    "notifyStaff": true
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "facilityId": "fac-12345",
      "previousStatus": {
        "securityLevel": "NORMAL",
        "lockdownStatus": "NONE"
      },
      "newStatus": {
        "securityLevel": "ELEVATED",
        "lockdownStatus": "PARTIAL"
      },
      "changedBy": "sec-12345",
      "changedByName": "Security Officer Adams",
      "reason": "Security incident in housing unit requires elevated security measures",
      "estimatedDuration": 240,
      "notificationsSent": 47,
      "impactedScheduledEvents": 12,
      "educationalImpact": {
        "cancelledClasses": 8,
        "postponedExams": 2,
        "affectedStudents": 78
      }
    }
  }
  ```

## Implementation Instructions

1. **Security Management Overview:**
   - Create a comprehensive security management system for prison education
   - Design interfaces with Federal Prison Commission branding
   - Implement role-based security access controls
   - Build interfaces for incident reporting, security profiling, and status management
   - Create workflows that balance education needs with security requirements

2. **Incident Reporting and Management:**
   - Design incident reporting interfaces with:
     - Quick incident logging capability for educational staff
     - Categorization by incident type and severity
     - Location and involved persons management
     - Evidence and documentation upload
     - Immediate action recording
     - Notification and escalation workflows
   - Create incident management dashboards:
     - Active incidents overview
     - Investigation status tracking
     - Resolution and outcome documentation
     - Pattern recognition and trend analysis
     - Statistical reporting and visualization
     - Educational impact assessment
   - Implement incident response workflows
   - Add security incident prevention recommendations

3. **Security Classification Management:**
   - Design security classification interfaces with:
     - Student security profile management
     - Risk assessment tools and scoring
     - Classification change request workflow
     - Approval and review processes
     - Security clearance requirements for programs
     - Educational access implication analysis
   - Create classification tools:
     - Automated risk assessment calculators
     - Behavior-based recommendation system
     - Educational progress impact assessment
     - Classification review scheduling
     - Multi-factor security evaluation
   - Implement classification change auditing
   - Add educational program eligibility checking

4. **Restriction Management:**
   - Design restriction management interfaces with:
     - Individual and group restriction implementation
     - Duration and condition configuration
     - Area-specific access limitation tools
     - Temporary and permanent restriction handling
     - Educational accommodation planning
     - Restriction review and appeal processes
   - Create restriction workflow tools:
     - Educational impact assessment
     - Alternative learning arrangement planning
     - Automatic restriction expiration handling
     - Staged privilege restoration tracking
     - Progress-based restriction modification
   - Implement restriction notification system
   - Add educational continuity planning for restricted students

5. **Facility Security Status:**
   - Design facility security status interfaces with:
     - Real-time security level indicators
     - Lockdown status management
     - Area-specific restriction configuration
     - Movement control visualization
     - Educational schedule impact assessment
     - Incident-driven status updates
   - Create security response tools:
     - Rapid lockdown implementation
     - Educational staff notification system
     - Class cancellation and rescheduling
     - Emergency response coordination
     - Student accountability tracking
     - Security resource deployment
   - Implement graduated security level management
   - Add post-incident educational recovery planning

6. **Security Analytics:**
   - Design security analytics dashboards with:
     - Incident trend visualization
     - Security risk heat mapping
     - Educational area security assessment
     - Correlation between security events and education
     - Predictive security risk modeling
     - Preventive measure effectiveness tracking
   - Create analytical tools:
     - Pattern detection in security incidents
     - Anomaly identification in student behavior
     - Resource allocation optimization
     - Risk factor identification in educational settings
     - Best practice recommendation engine
   - Implement regular security assessment reporting
   - Add data-driven security improvement recommendations

7. **Educational Security Coordination:**
   - Design coordination interfaces with:
     - Educational schedule and security alignment
     - Student movement planning and tracking
     - High-risk activity approval workflow
     - Special education event security planning
     - Guest speaker and visitor security processing
     - External resource security clearance
   - Create collaboration tools:
     - Joint security-education planning workspace
     - Security-aware schedule optimization
     - Movement coordination system
     - Resource security validation
     - Curriculum security review workflow
   - Implement security-education communication channels
   - Add program security impact assessment tools

8. **Security Compliance and Training:**
   - Design compliance management interfaces with:
     - Security policy repository and reference
     - Compliance tracking and monitoring
     - Required security training management
     - Security incident simulation tools
     - Protocol knowledge assessment
     - Compliance reporting and documentation
   - Create security training modules:
     - Educator-specific security protocols
     - Classroom security management
     - Incident recognition and response
     - De-escalation techniques
     - Educational material security handling
     - Student behavior assessment
   - Implement automated compliance alerts
   - Add security protocol effectiveness evaluation tools 

the ui must be modern profectional and beautiful top of the time