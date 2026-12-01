# Enhanced Dashboard Prompt

## Dashboard APIs

### 1. Get Dashboard Data API
- **Endpoint:** `GET /api/v1/dashboard`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200) for Admin:**
  ```json
  {
    "status": "success",
    "data": {
      "stats": {
        "totalStudents": 245,
        "activeStudents": 218,
        "totalTeachers": 32,
        "totalCourses": 56,
        "attendanceRate": 92.7,
        "completionRate": 85.3,
        "newEnrollments": 18
      },
      "recentActivities": [
        {
          "id": "act-12345",
          "type": "ENROLLMENT",
          "description": "New student enrolled in Basic Mathematics",
          "timestamp": "2023-07-15T14:30:00Z",
          "relatedId": "stu-67890",
          "relatedType": "STUDENT"
        },
        // More activities...
      ],
      "upcomingEvents": [
        {
          "id": "evt-56789",
          "title": "End of Semester Exams",
          "startDate": "2023-07-20T09:00:00Z",
          "endDate": "2023-07-25T16:00:00Z",
          "type": "EXAM_PERIOD"
        },
        // More events...
      ],
      "programPerformance": [
        {
          "programId": "prog-12345",
          "programName": "Basic Education",
          "enrollmentCount": 98,
          "completionRate": 88.5,
          "averageGrade": 74.2
        },
        // More programs...
      ],
      "securityDistribution": {
        "level1": 65,
        "level2": 103,
        "level3": 50,
        "level4": 27
      }
    }
  }
  ```

- **Success Response (200) for Teacher:**
  ```json
  {
    "status": "success",
    "data": {
      "stats": {
        "teachingCourses": 5,
        "totalStudents": 87,
        "averageAttendance": 91.2,
        "upcomingAssignments": 3,
        "pendingGrades": 12
      },
      "courses": [
        {
          "id": "crs-12345",
          "code": "MATH-101",
          "name": "Basic Mathematics",
          "studentsCount": 22,
          "attendanceRate": 93.5,
          "averageGrade": 76.8,
          "nextSession": "2023-07-16T10:00:00Z"
        },
        // More courses...
      ],
      "recentSubmissions": [
        {
          "id": "sub-67890",
          "studentName": "John Doe",
          "courseCode": "MATH-101",
          "assignmentTitle": "Week 5 Problems",
          "submittedAt": "2023-07-14T15:45:00Z",
          "status": "PENDING_REVIEW"
        },
        // More submissions...
      ],
      "upcomingEvents": [
        {
          "id": "evt-56789",
          "title": "Mathematics Department Meeting",
          "startDate": "2023-07-18T13:00:00Z",
          "type": "MEETING"
        },
        // More events...
      ]
    }
  }
  ```

- **Success Response (200) for Student:**
  ```json
  {
    "status": "success",
    "data": {
      "stats": {
        "enrolledCourses": 4,
        "completedCourses": 2,
        "averageGrade": 78.5,
        "attendanceRate": 95.2,
        "pendingAssignments": 2
      },
      "courses": [
        {
          "id": "crs-23456",
          "code": "ENG-102",
          "name": "Basic English",
          "progress": 65,
          "grade": 82,
          "nextSession": "2023-07-16T14:00:00Z"
        },
        // More courses...
      ],
      "upcomingAssignments": [
        {
          "id": "asg-78901",
          "courseCode": "ENG-102",
          "title": "Essay Writing Exercise",
          "dueDate": "2023-07-20T23:59:59Z",
          "status": "NOT_STARTED"
        },
        // More assignments...
      ],
      "recentGrades": [
        {
          "id": "grd-34567",
          "courseCode": "MATH-101",
          "title": "Mid-term Exam",
          "grade": 76,
          "outOf": 100,
          "gradedDate": "2023-07-10T11:30:00Z"
        },
        // More grades...
      ],
      "releaseCountdown": {
        "releaseDate": "2024-05-15T00:00:00Z",
        "daysRemaining": 305,
        "educationalGoalsCompleted": 4,
        "educationalGoalsTotal": 10
      }
    }
  }
  ```

### 2. Get Notifications API
- **Endpoint:** `GET /api/v1/dashboard/notifications`
- **Headers:** Authorization: Bearer {accessToken}
- **Query Parameters:**
  ```
  isRead=false
  limit=10
  ```
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id": "not-12345",
        "type": "GRADE",
        "title": "New grade posted",
        "message": "Your grade for MATH-101 Mid-term Exam has been posted",
        "isRead": false,
        "createdAt": "2023-07-10T11:35:00Z",
        "relatedId": "grd-34567",
        "relatedType": "GRADE"
      },
      {
        "id": "not-67890",
        "type": "SYSTEM",
        "title": "Schedule change",
        "message": "Your ENG-102 class on July 17 has been rescheduled",
        "isRead": false,
        "createdAt": "2023-07-13T09:15:00Z",
        "relatedId": "crs-23456",
        "relatedType": "COURSE"
      },
      // More notifications...
    ],
    "pagination": {
      "total": 18,
      "unread": 7,
      "page": 1,
      "limit": 10,
      "totalPages": 2
    }
  }
  ```

### 3. Mark Notification as Read API
- **Endpoint:** `POST /api/v1/dashboard/notifications/{id}/read`
- **Headers:** Authorization: Bearer {accessToken}
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "data": {
      "id": "not-12345",
      "isRead": true
    }
  }
  ```

## Implementation Instructions

1. **Role-based Dashboard Overview:**
   - Create three distinct dashboard interfaces for Admin, Teacher, and Student roles
   - Design all dashboards with Federal Prison Commission branding (blue and gold)
   - Implement responsive layouts that work across devices
   - Create a unified notification system visible on all dashboards
   - Add proper loading states and error handling for all dashboard data

2. **Admin Dashboard Features:**
   - Design a comprehensive admin dashboard with:
     - Statistical overview cards (students, teachers, courses, attendance)
     - Interactive charts showing key performance indicators
     - Inmate education progress visualization by security level
     - Recent activity feed with filtering options
     - Quick action buttons for common administrative tasks
     - System alerts and security notifications panel
     - Facility status indicators and security notices
   - Create drill-down capabilities for detailed metrics
   - Implement program performance comparison tools
   - Add educational outcome tracking by security classification
   - Create export functionality for dashboard data

3. **Teacher Dashboard Features:**
   - Design a teacher-focused dashboard with:
     - Course teaching overview with student counts
     - Upcoming class schedule with facility information
     - Student attendance summaries with trend visualization
     - Assignment and grading tracking tools
     - Exam schedule and preparation status
     - Recent student submissions requiring attention
     - Security notifications related to students
   - Add quick actions for creating assignments and exams
   - Implement student performance trend visualization
   - Create grade distribution charts by course
   - Add direct links to courses, materials, and grade entry

4. **Student Dashboard Features:**
   - Design a student-centric dashboard with:
     - Course enrollment cards with progress indicators
     - Schedule for upcoming classes with location details
     - Assignment tracking with due dates and completion status
     - Recent grades visualization with feedback access
     - Learning progress visualization with achievement milestones
     - Release countdown with educational goal tracking
     - Course material quick access links
     - Institutional announcements and notices
   - Create motivational elements like badges and achievements
   - Implement visual course progress tracking
   - Add personal goal setting and tracking functionality
   - Create rehabilitation progress indicators

5. **Notification Center Features:**
   - Design a comprehensive notification system with:
     - Real-time or polling updates for new notifications
     - Visual indicators for unread notifications
     - Categorization by notification type
     - Ability to mark as read individually or in bulk
     - Filtering options for different notification types
     - Priority indicators for important notifications
     - Direct links to related content
   - Implement notification preferences settings
   - Create different notification styles based on type
   - Add security-related notification highlighting
   - Implement session-persistent notification counters

6. **Dashboard Widgets and Components:**
   - Design reusable dashboard widgets:
     - Calendar widget showing schedule and events
     - Message center for internal communication
     - Quick navigation tiles for frequently used features
     - Search functionality with recent searches
     - Task tracker for pending actions
     - Weather information (if outdoor activities are scheduled)
     - System status indicators
   - Implement drag-and-drop customization for admins/teachers
   - Create widget state persistence
   - Add widget collapse/expand functionality
   - Implement widget refresh capabilities

7. **Data Visualization Requirements:**
   - Create appropriate visualizations for different metrics:
     - Bar charts for grade distributions
     - Line charts for attendance trends
     - Pie charts for program enrollment distribution
     - Progress rings for course completion
     - Heat maps for schedule density
     - Security level distribution visualizations
   - Implement proper color coding for accessibility
   - Add interactive elements like tooltips and drill-downs
   - Create printable report generation from visualizations
   - Add data export capabilities (CSV, Excel)

8. **Mobile Considerations:**
   - Design mobile-optimized dashboard layouts
   - Create prioritized content for smaller screens
   - Implement swipe gestures for notification management
   - Add mobile-friendly data visualizations
   - Create simplified widget views for mobile
   - Implement offline access to critical dashboard information 
   
the ui must be modern profectional and beautiful top of the time