# Enhanced Facility Management Prompt

## Facility Management APIs

### 1. Create Facility API
- **Endpoint:** `POST /api/v1/facilities`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "name": "Federal Correctional Institution - East",
    "code": "FCI-EAST",
    "type": "MEDIUM_SECURITY",
    "capacity": 850,
    "address": {
      "street": "1200 Federal Prison Road",
      "city": "Atlanta",
      "state": "GA",
      "zipCode": "30301",
      "country": "USA"
    },
    "contact": {
      "phone": "+1-555-789-0123",
      "email": "admin@fci-east.fpc.gov",
      "fax": "+1-555-789-0124"
    },
    "securityLevels": ["LOW", "MEDIUM"],
    "educationUnits": 4,
    "operationalStatus": "ACTIVE"
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "fac-12345",
      "name": "Federal Correctional Institution - East",
      "code": "FCI-EAST",
      "type": "MEDIUM_SECURITY",
      "capacity": 850,
      "address": {
        "street": "1200 Federal Prison Road",
        "city": "Atlanta",
        "state": "GA",
        "zipCode": "30301",
        "country": "USA"
      },
      "contact": {
        "phone": "+1-555-789-0123",
        "email": "admin@fci-east.fpc.gov",
        "fax": "+1-555-789-0124"
      },
      "securityLevels": ["LOW", "MEDIUM"],
      "educationUnits": 4,
      "operationalStatus": "ACTIVE",
      "currentPopulation": 0,
      "createdAt": "2023-07-10T10:00:00Z",
      "updatedAt": "2023-07-10T10:00:00Z"
    }
  }
  ```

### 2. Get Facilities API
- **Endpoint:** `GET /api/v1/facilities`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  type=MEDIUM_SECURITY
  securityLevel=MEDIUM
  operationalStatus=ACTIVE
  search=East
  state=GA
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "fac-12345",
        "name": "Federal Correctional Institution - East",
        "code": "FCI-EAST",
        "type": "MEDIUM_SECURITY",
        "capacity": 850,
        "currentPopulation": 720,
        "address": {
          "city": "Atlanta",
          "state": "GA"
        },
        "securityLevels": ["LOW", "MEDIUM"],
        "educationUnits": 4,
        "operationalStatus": "ACTIVE"
      }
      // More facilities...
    ],
    "pagination": {
      "total": 32,
      "page": 1,
      "limit": 20,
      "totalPages": 2
    }
  }
  ```

### 3. Get Facility by ID API
- **Endpoint:** `GET /api/v1/facilities/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Full facility record
    }
  }
  ```

### 4. Update Facility API
- **Endpoint:** `PUT /api/v1/facilities/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "capacity": 900,
    "educationUnits": 5,
    "contact": {
      "phone": "+1-555-789-9876",
      "email": "updated-admin@fci-east.fpc.gov"
    }
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Updated facility record
    }
  }
  ```

### 5. Delete Facility API
- **Endpoint:** `DELETE /api/v1/facilities/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Facility removed successfully"
  }
  ```

### 6. Get Facility Rooms API
- **Endpoint:** `GET /api/v1/facilities/{id}/rooms`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  type=CLASSROOM
  securityLevel=MEDIUM
  available=true
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "room-23456",
        "name": "Education Wing - Room 103",
        "code": "EDU-103",
        "type": "CLASSROOM",
        "capacity": 25,
        "securityLevel": "MEDIUM",
        "equipment": ["COMPUTERS", "PROJECTOR", "WHITEBOARD"],
        "status": "AVAILABLE",
        "facilityId": "fac-12345",
        "building": "Education Wing",
        "floor": 1
      }
      // More rooms...
    ],
    "pagination": {
      "total": 15,
      "page": 1,
      "limit": 20,
      "totalPages": 1
    }
  }
  ```

### 7. Create Room API
- **Endpoint:** `POST /api/v1/facilities/{id}/rooms`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "name": "Computer Lab - Room B",
    "code": "COMP-B",
    "type": "COMPUTER_LAB",
    "capacity": 20,
    "securityLevel": "MEDIUM",
    "equipment": ["COMPUTERS", "PROJECTOR", "PRINTER", "WHITEBOARD"],
    "building": "Education Wing",
    "floor": 1,
    "notes": "20 secure terminals with restricted internet access"
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "room-34567",
      "name": "Computer Lab - Room B",
      "code": "COMP-B",
      "type": "COMPUTER_LAB",
      "capacity": 20,
      "securityLevel": "MEDIUM",
      "equipment": ["COMPUTERS", "PROJECTOR", "PRINTER", "WHITEBOARD"],
      "status": "AVAILABLE",
      "facilityId": "fac-12345",
      "building": "Education Wing",
      "floor": 1,
      "notes": "20 secure terminals with restricted internet access",
      "createdAt": "2023-07-10T11:30:00Z",
      "updatedAt": "2023-07-10T11:30:00Z"
    }
  }
  ```

### 8. Get Facility Security Status API
- **Endpoint:** `GET /api/v1/facilities/{id}/security-status`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "facilityId": "fac-12345",
      "name": "Federal Correctional Institution - East",
      "securityStatus": "NORMAL",
      "currentLockdownLevel": "NONE",
      "securityIncidents": {
        "last24Hours": 0,
        "last7Days": 2,
        "last30Days": 5
      },
      "movementRestrictions": {
        "educationWing": "NORMAL",
        "recreationArea": "NORMAL",
        "housingUnits": "NORMAL",
        "administrativeArea": "RESTRICTED"
      },
      "specialMeasures": [],
      "lastUpdated": "2023-07-12T08:00:00Z",
      "scheduledDrills": [
        {
          "type": "EMERGENCY_RESPONSE",
          "scheduledDate": "2023-07-25T10:00:00Z",
          "affectedAreas": ["ALL"]
        }
      ]
    }
  }
  ```

### 9. Get Facility Education Metrics API
- **Endpoint:** `GET /api/v1/facilities/{id}/education-metrics`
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
      "facilityId": "fac-12345",
      "name": "Federal Correctional Institution - East",
      "enrollmentMetrics": {
        "totalStudents": 325,
        "activeEnrollments": 512,
        "enrollmentRate": 78.6,
        "averageCoursesPerStudent": 1.6,
        "waitlistedStudents": 45
      },
      "completionMetrics": {
        "coursesCompleted": 187,
        "certificationsAwarded": 56,
        "completionRate": 82.3,
        "averageGrade": 78.4
      },
      "resourceUtilization": {
        "classroomUtilization": 87.5,
        "teacherUtilization": 92.1,
        "resourceAllocationRate": 85.6
      },
      "trend": [
        {
          "month": "2023-01",
          "enrollments": 295,
          "completions": 28,
          "completionRate": 80.5
        },
        {
          "month": "2023-02",
          "enrollments": 305,
          "completions": 31,
          "completionRate": 81.2
        },
        // More monthly trends...
      ]
    }
  }
  ```

## Implementation Instructions

1. **Facility Management Overview:**
   - Create a comprehensive facility management system for prison education administration
   - Design interfaces with Federal Prison Commission branding
   - Implement security-level aware facility access controls
   - Build interfaces for facility configuration, room management, and operational status
   - Create specialized tools for correctional education space management

2. **Facility Directory and Profiles:**
   - Design facility directory interfaces with:
     - Searchable, filterable facility listings
     - Security level classification indicators
     - Population and capacity visualization
     - Geographical mapping and location information
     - Educational unit capacity highlighting
     - Operational status indicators
   - Create detailed facility profile pages with:
     - Comprehensive facility information
     - Security protocols and clearance requirements
     - Population demographics and education statistics
     - Facility layout visualizations
     - Emergency procedures and contacts
     - Education resource inventory
   - Implement facility photo management with security protocols
   - Add facility operations calendar integration

3. **Education Space Management:**
   - Design education space management interfaces with:
     - Classroom and learning space inventory
     - Security-level appropriate room allocation
     - Capacity and equipment tracking
     - Usage scheduling and availability
     - Maintenance status and scheduling
     - Special purpose space designation
   - Create comprehensive room management tools:
     - Visual floor plan and room location mapping
     - Equipment assignment and tracking
     - Security feature documentation
     - Access restriction configuration
     - Capacity planning and utilization metrics
   - Implement room reservation and scheduling system
   - Add security protocol integration for room access

4. **Security Integration:**
   - Design security management interfaces with:
     - Current facility security status indicators
     - Lockdown level management
     - Movement restriction configuration
     - Security incident reporting and tracking
     - Emergency response coordination
     - Educational impact assessment
   - Create security-education coordination tools:
     - Class schedule adjustments during security events
     - Student movement planning under restrictions
     - Education continuation during lockdowns
     - Secure material handling protocols
     - Alternative teaching location designation
   - Implement security alert notification system
   - Add security-aware scheduling contingency plans

5. **Resource and Equipment Management:**
   - Design resource management interfaces with:
     - Educational equipment inventory
     - Secure teaching material tracking
     - Technology resource allocation
     - Maintenance scheduling and status
     - Usage tracking and optimization
     - Security-appropriate resource assignment
   - Create equipment allocation workflows:
     - Security clearance validation for materials
     - Check-in/check-out procedures
     - Damage and loss reporting
     - Replacement request processing
     - Inventory reconciliation tools
   - Implement barcode/RFID tracking for resources
   - Add automatic maintenance notification system

6. **Capacity Planning and Utilization:**
   - Design capacity management interfaces with:
     - Population and education needs forecasting
     - Classroom capacity optimization
     - Teacher-to-student ratio planning
     - Education schedule optimization
     - Waitlist and demand management
     - Space utilization analytics
   - Create planning and analysis tools:
     - Education space utilization heat maps
     - Peak usage time identification
     - Underutilized resource reports
     - Demand projection modeling
     - Expansion planning support
   - Implement automatic schedule optimization suggestions
   - Add capacity constraint notifications and alerts

7. **Facility Operational Status:**
   - Design operational status management with:
     - Real-time facility status dashboard
     - Scheduled maintenance tracking
     - Emergency closure management
     - Weather impact assessment
     - Utility and service disruption handling
     - Educational impact reporting
   - Create operational communication tools:
     - Status change notifications
     - Contingency plan activation
     - Staff redeployment coordination
     - Make-up session scheduling
     - Remote learning activation (where permitted)
   - Implement automated operational impact analysis
   - Add contingency planning and preparation tools

8. **Education-Specific Facility Features:**
   - Design prison education-specific facility tools:
     - Security-level appropriate library spaces
     - Vocational training area management
     - Remote learning accommodation (where permitted)
     - Secure testing environments
     - Study space allocation and tracking
     - Rehabilitation program space designation
   - Create specialized education space features:
     - Visual monitoring configuration
     - Audio recording for language labs
     - Secure internet access management
     - Contraband inspection protocols
     - Interview and counseling space allocation
   - Implement education-security coordination system
   - Add facility education improvement recommendation tools 

the ui must be modern profectional and beautiful top of the time