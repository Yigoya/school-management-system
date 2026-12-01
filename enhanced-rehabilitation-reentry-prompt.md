# Enhanced Rehabilitation and Reentry Prompt

## Rehabilitation and Reentry APIs

### 1. Create Rehabilitation Plan API
- **Endpoint:** `POST /api/v1/rehabilitation/plans`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
    "startDate": "2023-07-01",
    "targetCompletionDate": "2024-07-01",
    "releaseDate": "2025-03-15",
    "primaryGoals": [
      {
        "type": "EDUCATION",
        "description": "Obtain GED certification",
        "targetDate": "2023-12-15"
      },
      {
        "type": "VOCATIONAL",
        "description": "Complete basic computer skills certification",
        "targetDate": "2024-03-30"
      },
      {
        "type": "BEHAVIORAL",
        "description": "Complete anger management program",
        "targetDate": "2023-10-30"
      }
    ],
    "assessmentResults": [
      {
        "assessmentType": "EDUCATIONAL_NEEDS",
        "assessmentDate": "2023-06-15",
        "results": {
          "readingLevel": "8TH_GRADE",
          "mathLevel": "7TH_GRADE",
          "languageLevel": "9TH_GRADE"
        }
      },
      {
        "assessmentType": "VOCATIONAL_INTERESTS",
        "assessmentDate": "2023-06-20",
        "results": {
          "primaryInterests": ["TECHNOLOGY", "CONSTRUCTION"],
          "strengths": ["DETAIL_ORIENTED", "PROBLEM_SOLVING"]
        }
      }
    ],
    "specialConsiderations": "Student has expressed interest in technology careers and has shown aptitude in mathematics despite testing below grade level.",
    "recommendedPrograms": ["GED_PREPARATION", "COMPUTER_SKILLS_BASIC", "ANGER_MANAGEMENT"]
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "rehab-12345",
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
      "startDate": "2023-07-01",
      "targetCompletionDate": "2024-07-01",
      "releaseDate": "2025-03-15",
      "status": "ACTIVE",
      "primaryGoals": [
        {
          "id": "goal-23456",
          "type": "EDUCATION",
          "description": "Obtain GED certification",
          "targetDate": "2023-12-15",
          "status": "PENDING"
        },
        {
          "id": "goal-23457",
          "type": "VOCATIONAL",
          "description": "Complete basic computer skills certification",
          "targetDate": "2024-03-30",
          "status": "PENDING"
        },
        {
          "id": "goal-23458",
          "type": "BEHAVIORAL",
          "description": "Complete anger management program",
          "targetDate": "2023-10-30",
          "status": "PENDING"
        }
      ],
      "assessmentResults": [
        {
          "assessmentType": "EDUCATIONAL_NEEDS",
          "assessmentDate": "2023-06-15",
          "results": {
            "readingLevel": "8TH_GRADE",
            "mathLevel": "7TH_GRADE",
            "languageLevel": "9TH_GRADE"
          }
        },
        {
          "assessmentType": "VOCATIONAL_INTERESTS",
          "assessmentDate": "2023-06-20",
          "results": {
            "primaryInterests": ["TECHNOLOGY", "CONSTRUCTION"],
            "strengths": ["DETAIL_ORIENTED", "PROBLEM_SOLVING"]
          }
        }
      ],
      "specialConsiderations": "Student has expressed interest in technology careers and has shown aptitude in mathematics despite testing below grade level.",
      "recommendedPrograms": ["GED_PREPARATION", "COMPUTER_SKILLS_BASIC", "ANGER_MANAGEMENT"],
      "createdAt": "2023-06-25T10:30:00Z",
      "updatedAt": "2023-06-25T10:30:00Z",
      "createdById": "stf-78901",
      "createdBy": {
        "name": "James Wilson",
        "role": "EDUCATION_COUNSELOR"
      }
    }
  }
  ```

### 2. Get Rehabilitation Plans API
- **Endpoint:** `GET /api/v1/rehabilitation/plans`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  studentId=b5c67d89-f1e2-3456-ghij-789012klmnop
  status=ACTIVE
  goalType=EDUCATION
  releaseDate=2025-03-15
  search=John
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "rehab-12345",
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
        "startDate": "2023-07-01",
        "releaseDate": "2025-03-15",
        "status": "ACTIVE",
        "completionRate": 15,
        "goalCount": {
          "total": 3,
          "completed": 0,
          "inProgress": 1,
          "pending": 2
        }
      }
      // More plans...
    ],
    "pagination": {
      "total": 45,
      "page": 1,
      "limit": 20,
      "totalPages": 3
    }
  }
  ```

### 3. Get Rehabilitation Plan by ID API
- **Endpoint:** `GET /api/v1/rehabilitation/plans/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      // Full rehabilitation plan record
    }
  }
  ```

### 4. Update Goal Status API
- **Endpoint:** `PUT /api/v1/rehabilitation/goals/{id}`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "status": "IN_PROGRESS",
    "notes": "Student has enrolled in GED preparation course and completed initial assessment",
    "progressPercentage": 15
  }
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "goal-23456",
      "type": "EDUCATION",
      "description": "Obtain GED certification",
      "targetDate": "2023-12-15",
      "status": "IN_PROGRESS",
      "progressPercentage": 15,
      "notes": "Student has enrolled in GED preparation course and completed initial assessment",
      "updatedAt": "2023-07-10T14:30:00Z",
      "updatedById": "tch-34567",
      "updatedBy": {
        "name": "Sarah Johnson",
        "role": "TEACHER"
      }
    }
  }
  ```

### 5. Add Progress Note API
- **Endpoint:** `POST /api/v1/rehabilitation/plans/{id}/notes`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "note": "Student demonstrated excellent progress in mathematics section of GED preparation, scoring 85% on practice test",
    "category": "ACADEMIC_PROGRESS",
    "visibility": ["EDUCATION_STAFF", "COUNSELORS"]
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "note-34567",
      "rehabilitationPlanId": "rehab-12345",
      "note": "Student demonstrated excellent progress in mathematics section of GED preparation, scoring 85% on practice test",
      "category": "ACADEMIC_PROGRESS",
      "visibility": ["EDUCATION_STAFF", "COUNSELORS"],
      "createdAt": "2023-07-15T10:30:00Z",
      "createdById": "tch-34567",
      "createdBy": {
        "name": "Sarah Johnson",
        "role": "TEACHER"
      }
    }
  }
  ```

### 6. Get Student Progress Summary API
- **Endpoint:** `GET /api/v1/rehabilitation/students/{id}/progress`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
      "student": {
        "registrationId": "STU-2023-001",
        "name": "John Doe",
        "photoUrl": "/uploads/students/john-doe.jpg"
      },
      "releaseDate": "2025-03-15",
      "daysToRelease": 609,
      "rehabilitationPlanId": "rehab-12345",
      "rehabilitationStatus": "ACTIVE",
      "overallProgress": 15,
      "goalProgress": {
        "EDUCATION": {
          "totalGoals": 1,
          "completed": 0,
          "inProgress": 1,
          "averageProgress": 15
        },
        "VOCATIONAL": {
          "totalGoals": 1,
          "completed": 0,
          "inProgress": 0,
          "averageProgress": 0
        },
        "BEHAVIORAL": {
          "totalGoals": 1,
          "completed": 0,
          "inProgress": 0,
          "averageProgress": 0
        }
      },
      "recentAchievements": [
        {
          "type": "COURSE_MILESTONE",
          "description": "Completed first module of GED Mathematics with 85% score",
          "achievedAt": "2023-07-14T15:30:00Z"
        }
      ],
      "educationalProgress": {
        "enrolledCourses": 2,
        "completedCourses": 0,
        "averageGrade": 83.5,
        "attendanceRate": 95.0,
        "currentSkillLevels": {
          "reading": "9TH_GRADE",
          "math": "8TH_GRADE",
          "language": "9TH_GRADE"
        }
      },
      "employabilityMetrics": {
        "jobReadinessScore": 65,
        "acquiredSkills": ["BASIC_COMPUTER", "WORKPLACE_COMMUNICATION"],
        "completedCertifications": [],
        "inProgressCertifications": ["GED"]
      }
    }
  }
  ```

### 7. Create Reentry Plan API
- **Endpoint:** `POST /api/v1/reentry/plans`
- **Headers:** Authorization: Bearer {accessToken}
- **Request Body:**
  ```json
  {
    "studentId": "b5c67d89-f1e2-3456-ghij-789012klmnop",
    "releaseDate": "2025-03-15",
    "releaseLocation": {
      "city": "Atlanta",
      "state": "GA",
      "zipCode": "30301"
    },
    "housing": {
      "status": "PLANNED",
      "arrangement": "FAMILY_RESIDENCE",
      "details": "Will reside with brother at verified address"
    },
    "employment": {
      "status": "POTENTIAL_LEADS",
      "field": "CONSTRUCTION",
      "details": "Two potential employers identified through reentry program"
    },
    "education": {
      "status": "PLANNED_CONTINUATION",
      "details": "Plans to continue vocational training at Atlanta Technical College",
      "programName": "Computer Network Technician Certificate"
    },
    "supportNetwork": [
      {
        "name": "James Doe",
        "relationship": "BROTHER",
        "contactInfo": {
          "phone": "+1-555-123-4567",
          "email": "james.doe@example.com"
        },
        "isEmergencyContact": true
      }
    ],
    "communityResources": [
      {
        "type": "EMPLOYMENT_ASSISTANCE",
        "name": "Atlanta Reentry Employment Program",
        "contactInfo": {
          "phone": "+1-555-987-6543",
          "email": "info@arep.org",
          "website": "https://www.arep.org"
        }
      }
    ],
    "healthcareContinuity": {
      "hasMedicalNeeds": false,
      "hasInsurance": false,
      "plannedProvider": "Atlanta Community Health Center"
    }
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "reentry-23456",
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
      "releaseDate": "2025-03-15",
      "daysToRelease": 609,
      "releaseLocation": {
        "city": "Atlanta",
        "state": "GA",
        "zipCode": "30301"
      },
      "housing": {
        "status": "PLANNED",
        "arrangement": "FAMILY_RESIDENCE",
        "details": "Will reside with brother at verified address"
      },
      "employment": {
        "status": "POTENTIAL_LEADS",
        "field": "CONSTRUCTION",
        "details": "Two potential employers identified through reentry program"
      },
      "education": {
        "status": "PLANNED_CONTINUATION",
        "details": "Plans to continue vocational training at Atlanta Technical College",
        "programName": "Computer Network Technician Certificate"
      },
      "supportNetwork": [
        {
          "name": "James Doe",
          "relationship": "BROTHER",
          "contactInfo": {
            "phone": "+1-555-123-4567",
            "email": "james.doe@example.com"
          },
          "isEmergencyContact": true
        }
      ],
      "communityResources": [
        {
          "type": "EMPLOYMENT_ASSISTANCE",
          "name": "Atlanta Reentry Employment Program",
          "contactInfo": {
            "phone": "+1-555-987-6543",
            "email": "info@arep.org",
            "website": "https://www.arep.org"
          }
        }
      ],
      "healthcareContinuity": {
        "hasMedicalNeeds": false,
        "hasInsurance": false,
        "plannedProvider": "Atlanta Community Health Center"
      },
      "status": "DRAFT",
      "completeness": 65,
      "createdAt": "2023-07-12T11:30:00Z",
      "updatedAt": "2023-07-12T11:30:00Z",
      "createdById": "stf-12345",
      "createdBy": {
        "name": "Alice Thompson",
        "role": "REENTRY_COUNSELOR"
      }
    }
  }
  ```

### 8. Get Reentry Plans API
- **Endpoint:** `GET /api/v1/reentry/plans`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  studentId=b5c67d89-f1e2-3456-ghij-789012klmnop
  status=DRAFT
  releaseDateFrom=2025-01-01
  releaseDateTo=2025-06-30
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "reentry-23456",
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
        "releaseDate": "2025-03-15",
        "daysToRelease": 609,
        "releaseLocation": {
          "city": "Atlanta",
          "state": "GA"
        },
        "status": "DRAFT",
        "completeness": 65
      }
      // More plans...
    ],
    "pagination": {
      "total": 28,
      "page": 1,
      "limit": 20,
      "totalPages": 2
    }
  }
  ```

### 9. Get Education Continuity Resources API
- **Endpoint:** `GET /api/v1/reentry/resources/education`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  state=GA
  city=Atlanta
  educationLevel=CERTIFICATE
  field=COMPUTER_NETWORKING
  page=1
  limit=20
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "edu-12345",
        "name": "Atlanta Technical College",
        "type": "COMMUNITY_COLLEGE",
        "location": {
          "address": "1560 Metropolitan Pkwy SW",
          "city": "Atlanta",
          "state": "GA",
          "zipCode": "30310"
        },
        "programs": [
          {
            "name": "Computer Network Technician Certificate",
            "level": "CERTIFICATE",
            "duration": "9 months",
            "description": "Entry-level networking certification program",
            "requirements": [
              "High school diploma or GED",
              "Basic computer literacy"
            ],
            "tuition": "$3,500",
            "financialAid": true,
            "acceptsReentryStudents": true
          }
        ],
        "contactInfo": {
          "phone": "+1-404-555-1234",
          "email": "admissions@atlantatech.edu",
          "website": "https://www.atlantatech.edu"
        },
        "reentryServices": [
          "Dedicated reentry counselor",
          "Tuition assistance program for formerly incarcerated students",
          "Job placement services"
        ]
      }
      // More education resources...
    ],
    "pagination": {
      "total": 8,
      "page": 1,
      "limit": 20,
      "totalPages": 1
    }
  }
  ```

## Implementation Instructions

1. **Rehabilitation Management Overview:**
   - Create a comprehensive rehabilitation tracking system for prison education
   - Design interfaces with Federal Prison Commission branding
   - Implement role-based rehabilitation data access controls
   - Build interfaces for rehabilitation planning, progress tracking, and outcome assessment
   - Create tools that focus on educational achievement as a core rehabilitation strategy

2. **Rehabilitation Plan Development:**
   - Design plan development interfaces with:
     - Educational and skills needs assessment tools
     - Goal setting and milestone creation
     - Program recommendation engine
     - Timeline visualization and planning
     - Multi-disciplinary input coordination
     - Security classification integration
   - Create personalized planning tools:
     - Student interest and aptitude assessment
     - Educational pathway visualization
     - Career exploration and planning
     - Skill gap analysis and remediation planning
     - Behavioral improvement objectives
     - Post-release preparation integration
   - Implement plan approval and review workflow
   - Add automated program recommendation system

3. **Progress Tracking and Management:**
   - Design progress tracking interfaces with:
     - Goal achievement monitoring
     - Educational milestone tracking
     - Skill acquisition visualization
     - Behavioral improvement measurement
     - Timeline-based progress views
     - Multi-stakeholder feedback collection
   - Create progress assessment tools:
     - Educational assessment and testing
     - Skill certification tracking
     - Behavioral improvement documentation
     - Work product portfolio development
     - Comparative progress analysis
     - Achievement recognition system
   - Implement automated progress notifications
   - Add intervention recommendation for stalled progress

4. **Rehabilitation Analytics:**
   - Design rehabilitation analytics dashboards with:
     - Educational outcome visualization
     - Goal achievement rates by category
     - Program effectiveness measurement
     - Progress trend analysis
     - Behavioral improvement correlation
     - Predictive success modeling
   - Create analytical tools:
     - Rehabilitation program impact assessment
     - Success factor identification
     - Intervention effectiveness evaluation
     - Resource allocation optimization
     - Best practice identification
     - Education-focused rehabilitation validation
   - Implement rehabilitation outcome reporting
   - Add data-driven program improvement recommendations

5. **Reentry Planning:**
   - Design reentry planning interfaces with:
     - Post-release timeline development
     - Education continuity planning
     - Employment preparation tools
     - Housing arrangement coordination
     - Support network documentation
     - Community resource connection
   - Create reentry preparation tools:
     - Educational transcript preparation
     - Certificate and credential packaging
     - Portfolio development for employment
     - Resume and application builders
     - Interview preparation resources
     - Continued education application support
   - Implement reentry plan review workflow
   - Add community resource matching system

6. **Resource and Referral Management:**
   - Design resource management interfaces with:
     - Community education program database
     - Employment opportunity tracking
     - Housing resource directory
     - Support service catalog
     - Educational scholarship information
     - Vocational training options
   - Create referral workflow tools:
     - Educational program matching
     - Employment skill matching
     - Housing need evaluation
     - Support service coordination
     - Application assistance tracking
     - Acceptance and enrollment monitoring
   - Implement resource verification system
   - Add post-release resource connection tracking

7. **Education Continuity Planning:**
   - Design education continuity interfaces with:
     - Academic record consolidation
     - Degree and certification planning
     - Transfer credit evaluation
     - Financial aid and scholarship exploration
     - Educational institution matching
     - Enrollment assistance
   - Create education transition tools:
     - Academic advising simulation
     - Educational goal refinement
     - Curriculum planning and mapping
     - Learning style adaptation strategies
     - Study skill development resources
     - Educational support network building
   - Implement education transition readiness assessment
   - Add automated educational institution matching

8. **Post-Release Success Tracking:**
   - Design post-release tracking interfaces with:
     - Educational achievement monitoring
     - Employment retention tracking
     - Continuing education enrollment
     - Certification completion verification
     - Community integration measurement
     - Educational outcome assessment
   - Create success evaluation tools:
     - Educational ROI calculation
     - Employment correlation analysis
     - Recidivism reduction measurement
     - Economic impact assessment
     - Quality of life improvement tracking 
     - Educational attainment comparison
   - Implement privacy-conscious outcome tracking
   - Add success story collection and anonymization 

the ui must be modern profectional and beautiful top of the time