# Prison Education Management System Frontend Development Prompts

## Overview

These prompts are designed to guide the development of a production-ready React TypeScript frontend for the Federal Prison Commission's School Management System. The system will provide educational management tools for prison institutions, allowing administrators, teachers, and inmates (students) to access educational resources based on their roles.

The frontend will implement the design based on the official Federal Prison Commission color scheme (blue and gold) with proper branding and accessibility features.

## Prompt 1: Project Setup and Core Architecture

Create a modern React TypeScript project for the Prison Education Management System with the following specifications:

1. **Technology Stack**:
   - React 18+ with TypeScript 5+
   - Vite as the build tool
   - React Router v6+ for routing
   - Redux Toolkit and RTK Query for state management and API data fetching
   - Zod for runtime data validation
   - TailwindCSS with a custom theme matching the blue and gold of the Federal Prison Commission logo
   - Vitest and React Testing Library for testing
   - ESLint and Prettier for code quality

2. **Project Structure**:
   ```
   /src
     /assets
       /images
         - logo.svg (Federal Prison Commission logo)
       /icons
     /components
       /ui (reusable UI components)
       /layouts
       /forms
     /features (organized by domain)
       /auth
       /dashboard
       /students
       /courses
       /attendance
       /grades
       /exams
       /documents
       /reports
     /hooks
     /services
       /api
       /auth
     /store
     /utils
     /types
     /i18n (internationalization - Amharic, English, Afan Oromo)
   ```

3. **Theme Configuration**:
   - Primary colors: Deep Blue (#1a237e) and Gold (#ffd700) based on the Federal Prison Commission logo
   - Use a professional, accessible color palette derived from these colors
   - Create a theme with proper contrast ratios for accessibility
   - Implement dark mode support

4. **Base Configuration**:
   - Set up environment configuration for development, testing, and production
   - Configure API base URL and timeout settings
   - Implement proper error handling and logging services
   - Set up internationalization with support for Amharic, English, and Afan Oromo

5. **Design System**:
   - Create a comprehensive component library based on the Federal Prison Commission branding
   - Include the prison commission logo in the header/navigation
   - Use appropriate security-themed iconography where relevant
   - Ensure all components meet WCAG accessibility standards

6. **API Configuration**:
   - Base API configuration:
   ```typescript
   // src/services/api/apiConfig.ts
   import axios from 'axios';

   export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
   
   export const apiClient = axios.create({
     baseURL: API_BASE_URL,
     timeout: 30000, // 30 seconds
     headers: {
       'Content-Type': 'application/json',
     },
   });
   
   // Response and error handling
   apiClient.interceptors.response.use(
     (response) => response,
     (error) => {
       // Log errors to monitoring service
       console.error('API Error:', error);
       return Promise.reject(error);
     }
   );
   ```

## Prompt 2: Authentication and Authorization System

Implement a secure authentication and authorization system with the following specifications:

1. **Authentication APIs**:

   a. **Login API**:
   - Endpoint: `POST /api/v1/auth/login`
   - Request Body:
     ```json
     {
       "email": "teacher@prison-edu.org",
       "password": "SecurePassword123",
       "rememberMe": true
     }
     ```
   - Success Response (200):
     ```json
     {
       "status": "success",
       "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
       "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
       "user": {
         "id": "a1b2c3d4-e5f6-7890-abcd-1234567890ab",
         "email": "teacher@prison-edu.org",
         "role": "TEACHER",
         "isActive": true,
         "preferredLanguage": "ENGLISH",
         "profile": {
           "firstName": "James",
           "lastName": "Wilson",
           "photoUrl": "/uploads/teachers/james-wilson.jpg"
         }
       }
     }
     ```
   - Error Response (401):
     ```json
     {
       "status": "error",
       "message": "Invalid email or password"
     }
     ```

   b. **Refresh Token API**:
   - Endpoint: `POST /api/v1/auth/refresh`
   - Request Body:
     ```json
     {
       "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
     }
     ```
   - Success Response (200): Same as login response

   c. **Logout API**:
   - Endpoint: `POST /api/v1/auth/logout`
   - Request Body:
     ```json
     {
       "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
     }
     ```
   - Success Response (200):
     ```json
     {
       "status": "success",
       "message": "Logged out successfully"
     }
     ```

   d. **Logout All Devices API**:
   - Endpoint: `POST /api/v1/auth/logout-all`
   - Headers: Authorization: Bearer {accessToken}
   - Success Response (200):
     ```json
     {
       "status": "success",
       "message": "Logged out from all devices"
     }
     ```

   e. **Change Password API**:
   - Endpoint: `POST /api/v1/auth/change-password`
   - Headers: Authorization: Bearer {accessToken}
   - Request Body:
     ```json
     {
       "currentPassword": "CurrentPassword123",
       "newPassword": "NewSecurePassword456",
       "confirmPassword": "NewSecurePassword456"
     }
     ```
   - Success Response (200):
     ```json
     {
       "status": "success",
       "message": "Password changed successfully"
     }
     ```

2. **Authentication Pages**:

   Create the following authentication-related pages with Federal Prison Commission branding (blue and gold color scheme):

   a. **Login Page**:
   - Design a secure login form with prison commission logo
   - Include email and password fields with validation
   - Add "Remember me" functionality
   - Implement form validation matching backend requirements
   - Display appropriate error messages
   - Add password visibility toggle
   - Include language selector (Amharic, English, Afan Oromo)
   - Display a security notice about unauthorized access
   - Include a prison facility selector dropdown

   b. **Password Reset Flow**:
   - Forgot password page with email input
   - Password reset confirmation screen
   - New password entry form with security requirements
   - Success confirmation page with return to login option

3. **Security Implementation Requirements**:

   a. **Token Management**:
   - Store access token in memory only (not localStorage/sessionStorage)
   - Handle HTTP-only cookies for refresh tokens
   - Implement token refresh before expiration
   - Add automatic token refresh on 401 responses
   - Include token validation and expiration checks

   b. **Authorization Features**:
   - Implement role-based access control (ADMIN, TEACHER, STUDENT)
   - Create protected route components that check user roles
   - Handle unauthorized access attempts with appropriate redirects
   - Implement permission-based UI rendering (hide/show elements)
   - Create an "Unauthorized" page with helpful messaging

   c. **Session Security**:
   - Add session timeout handling (15 minutes of inactivity)
   - Implement session timeout warning (1 minute before expiry)
   - Create session activity tracking
   - Add automatic logout for inactive sessions
   - Implement "Stay logged in" functionality

4. **API Security**:

   a. **Request/Response Handling**:
   - Add authentication headers to all protected requests
   - Implement error handling for authentication failures
   - Add request retry logic for network failures
   - Include loading states during authentication
   - Create error message displays for failed auth attempts

   b. **Security Measures**:
   - Implement input sanitization to prevent XSS
   - Add CSRF protection for authentication endpoints
   - Create secure form submission handling
   - Implement login attempt limiting UI
   - Add secure HTTP headers for all requests

5. **Testing Scenarios**:

   Implement comprehensive testing for the authentication flow:
   - Successful login with correct credentials
   - Failed login with incorrect credentials
   - Token refresh when access token expires
   - Automatic logout on session timeout
   - Role-based access to protected routes
   - Password change functionality
   - Logout from single device
   - Logout from all devices

## Prompt 3: Layout and Navigation System

Create a robust layout and navigation system appropriate for a prison education context:

1. **Main Layouts**:
   - Public layout (for unauthenticated users)
   - Admin dashboard layout
   - Teacher dashboard layout
   - Student dashboard layout
   - Each layout should prominently feature the Federal Prison Commission logo and branding

2. **Navigation Components**:
   - Role-based sidebar navigation
   - Breadcrumb navigation
   - Mobile-responsive navigation menu
   - Quick access toolbar for common actions

3. **Header Features**:
   - User profile dropdown
   - Notifications center
   - Language selector (Amharic, English, Afan Oromo)
   - Help/documentation access
   - Prison facility identifier

4. **Footer Components**:
   - Copyright information
   - Privacy policy and terms links
   - Federal Prison Commission information
   - Version information

5. **Accessibility Features**:
   - Keyboard navigation support
   - Screen reader compatibility
   - Focus management
   - High contrast mode option

## Prompt 4: Dashboard Implementations

Develop role-specific dashboards that provide relevant information and quick access to features:

1. **Admin Dashboard**:
   - System overview statistics
   - Student enrollment metrics
   - Course performance indicators
   - Inmate education progress visualization
   - Quick actions menu for common administrative tasks
   - Recent activity feed
   - System alerts and notifications

2. **Teacher Dashboard**:
   - Class schedules and upcoming sessions
   - Student attendance tracker
   - Assignment and exam deadlines
   - Grade distribution visualizations
   - Quick access to course materials
   - Student progress indicators
   - Security notifications related to students

3. **Student Dashboard**:
   - Course enrollment status
   - Schedule for upcoming classes
   - Recent grades and feedback
   - Assignment deadlines
   - Learning progress visualization
   - Educational achievement badges
   - Course material access
   - Institutional announcements

4. **Common Dashboard Components**:
   - Notification center
   - Calendar widget
   - Message center
   - Quick navigation to frequently used features
   - Search functionality

## Prompt 5: Student Management Module

Develop the student management module with special consideration for the inmate context:

1. **Student List Features**:
   - Searchable, filterable student table
   - Student profile cards with security classification indicators
   - Bulk actions for administrators
   - Student status indicators (active, released, transferred)
   - Export capabilities (PDF, Excel)

2. **Student Profile Components**:
   - Personal information section (with appropriate privacy controls)
   - Academic progress tracker
   - Enrollment history
   - Attendance record
   - Grade history
   - Behavior and participation metrics
   - Security classification indicator (visible to admin/teachers only)
   - Sentence information (visible to admin only)

3. **Student Registration Form**:
   - Multi-step registration flow
   - Validation matching backend requirements
   - Inmate ID integration
   - Security classification selection
   - Course recommendation based on sentence duration
   - Document upload capabilities
   - Emergency contact information

4. **Inmate-Specific Features**:
   - Sentence duration visualization
   - Release date countdown
   - Education-to-release planning tools
   - Behavior-based privilege indicators
   - Facility transfer handling

5. **Print Features**:
   - Printable student ID cards
   - Progress reports
   - Certificate generation
   - Transcript generation

## Prompt 6: Course Management Module

Implement the course management module tailored for prison education:

1. **Course Catalog**:
   - Grid and list views of available courses
   - Course filtering by level, language, and category
   - Course detail modal/page
   - Enrollment capability for admins
   - Waitlist management
   - Multi-language course descriptions

2. **Course Detail Page**:
   - Course overview information
   - Syllabus and curriculum outline
   - Instructor information
   - Schedule information
   - Required materials list
   - Prerequisite courses
   - Success metrics and completion rates
   - Security level requirements

3. **Course Creation/Edit Form**:
   - Course information fields
   - Multi-language support for course content
   - Teacher assignment
   - Schedule configuration
   - Material requirements specification
   - Security clearance requirements
   - Capacity limitations

4. **Enrollment Management**:
   - Enrollment approval workflow
   - Capacity management
   - Prerequisite verification
   - Security clearance checks
   - Conflict detection with sentence duration
   - Wait-list prioritization

5. **Course Materials Management**:
   - Secure document repository
   - Restricted access based on enrollment
   - Material versioning
   - Content security classification
   - Print permissions management

## Prompt 7: Attendance and Scheduling System

Create an attendance and scheduling system suitable for a prison education environment:

1. **Schedule Components**:
   - Weekly/monthly calendar views
   - Class schedule display
   - Room allocation visualization
   - Security escort requirements
   - Conflict detection

2. **Attendance Management**:
   - Quick attendance recording interface for teachers
   - Batch attendance entry
   - Excused absence management
   - Attendance trend visualization
   - Absence notification system
   - Security incident integration

3. **Attendance Reports**:
   - Individual student attendance reports
   - Class-wide attendance statistics
   - Attendance trend analysis
   - Compliance reporting for mandatory education
   - Printable attendance records

4. **Schedule Management**:
   - Drag-and-drop schedule editor for administrators
   - Recurring schedule setup
   - Schedule change workflow with approvals
   - Facility lockdown accommodation
   - Special event scheduling

5. **Notification Features**:
   - Upcoming class reminders
   - Schedule change alerts
   - Attendance warning system
   - Automated reports to supervisors

## Prompt 8: Grade and Assessment Module

Implement a comprehensive grade and assessment system:

1. **Grade Management Interface**:
   - Grade entry forms for teachers
   - Bulk grade import capability
   - Grade distribution visualization
   - Performance trending
   - Comment and feedback system

2. **Assessment Creation Tools**:
   - Exam creation interface
   - Assignment specification builder
   - Rubric designer
   - Scheduling and deadline management
   - Security considerations for exam materials

3. **Student Grade View**:
   - Personal grade dashboard
   - Progress visualization
   - Achievement recognition
   - Improvement tracking
   - Feedback review interface

4. **Reporting Components**:
   - Individual progress reports
   - Class performance analytics
   - Grade distribution charts
   - Comparative analysis tools
   - Educational outcome measurement

5. **Certification System**:
   - Completion requirements tracking
   - Certificate template design
   - Automatic certification generation
   - Educational achievement records
   - Integration with parole considerations

## Prompt 9: Document Management System

Create a secure document management system appropriate for a prison context:

1. **Document Repository**:
   - Role-based document access
   - Document categorization and tagging
   - Search functionality
   - Version control
   - Usage tracking

2. **Upload Interface**:
   - Drag-and-drop upload
   - Batch upload capability
   - Metadata editor
   - Permission setting
   - Content security classification

3. **Document Viewer**:
   - In-app document preview
   - PDF, Word, PowerPoint, and image support
   - Annotation capabilities (for teachers)
   - Printing restrictions
   - Download controls

4. **Assignment Submission System**:
   - Student submission interface
   - Plagiarism detection integration
   - Feedback mechanism
   - Revision handling
   - Deadline enforcement

5. **Educational Resource Library**:
   - Categorized learning materials
   - Recommended resources
   - Usage analytics
   - Accessibility features
   - Multi-language support

## Prompt 10: Reporting and Analytics Module

Develop a comprehensive reporting and analytics system:

1. **Report Generator**:
   - Configurable report templates
   - Parameter selection interface
   - Output format options (PDF, Excel, CSV)
   - Scheduling of automated reports
   - Role-based report access

2. **Analytics Dashboard**:
   - Key performance indicators
   - Educational outcome metrics
   - Attendance and participation analytics
   - Grade distribution analysis
   - Student progress visualization

3. **Compliance Reporting**:
   - Mandatory education tracking
   - Certification completion rates
   - Institutional compliance metrics
   - Audit-ready reporting capabilities
   - Historical data archiving

4. **Student Success Metrics**:
   - Individual progress tracking
   - Skill acquisition visualization
   - Education-to-reintegration predictions
   - Behavioral correlation analysis
   - Program effectiveness evaluation

5. **Administrative Reports**:
   - Resource utilization analysis
   - Teacher performance metrics
   - Program cost-benefit analysis
   - Facility comparison tools
   - Historical trend analysis

## Prompt 11: Internationalization and Accessibility

Implement comprehensive internationalization and accessibility features:

1. **Multi-language Support**:
   - Complete translations for Amharic, English, and Afan Oromo
   - Language preference saving
   - Right-to-left support where needed
   - Language-specific formatting (dates, numbers)
   - Language switching interface

2. **Accessibility Implementation**:
   - WCAG 2.1 AA compliance
   - Screen reader compatibility
   - Keyboard navigation
   - Color contrast compliance
   - Focus management
   - Reduced motion options

3. **Cultural Considerations**:
   - Culturally appropriate icons and imagery
   - Calendar support for Ethiopian calendar
   - Localized content and examples
   - Cultural sensitivity in notifications and messaging
   - Support for local educational standards

4. **Usability Features**:
   - Text-to-speech integration
   - Font size adjustment
   - Simplified interface option
   - Guided workflows with help text
   - Context-sensitive help system

5. **Offline Capability**:
   - Progressive Web App implementation
   - Offline data access for critical features
   - Data synchronization when online
   - Graceful degradation of features when offline
   - Clear user feedback about offline status

## Prompt 12: Security and Privacy Features

Implement robust security and privacy features appropriate for a prison system:

1. **Security Measures**:
   - Activity logging and auditing
   - Session timeout enforcement
   - IP restriction capabilities
   - Brute force protection
   - Data loss prevention features

2. **Privacy Controls**:
   - Role-based data access restrictions
   - Personal data masking
   - Consent management
   - Data retention policies
   - Privacy policy implementation

3. **Sensitive Data Handling**:
   - Inmate information protection
   - Security classification handling
   - Release date information controls
   - Medical information protection
   - Sentence information access restrictions

4. **User Session Management**:
   - Concurrent session limitations
   - Session activity monitoring
   - Forced logout capabilities
   - Suspicious activity detection
   - Login notification system

5. **Administrative Controls**:
   - Emergency access revocation
   - System-wide announcements
   - Feature toggling for maintenance
   - Environment locking during incidents
   - User impersonation for troubleshooting (with audit logging)

## Prompt 13: Mobile Responsiveness and Offline Capabilities

Ensure the application works effectively across devices and network conditions:

1. **Responsive Design**:
   - Mobile-first approach for all interfaces
   - Adaptive layouts for tablets and desktops
   - Touch-friendly interface elements
   - Appropriate input methods for each device type
   - Print media optimization

2. **Progressive Web App Features**:
   - Service worker implementation
   - Manifest configuration
   - Installation capability
   - Push notification support
   - Offline data access

3. **Performance Optimization**:
   - Code splitting and lazy loading
   - Image optimization
   - Server-side rendering where appropriate
   - Caching strategies
   - Bundle size minimization

4. **Low Bandwidth Considerations**:
   - Data-saving mode
   - Reduced image quality option
   - Text-only version
   - Incremental loading patterns
   - Background synchronization

5. **Offline Workflows**:
   - Attendance recording offline
   - Grade entry in offline mode
   - Document access caching
   - Queue for actions when offline
   - Conflict resolution on reconnection

## Prompt 14: Testing and Quality Assurance

Implement comprehensive testing and quality assurance:

1. **Unit Testing**:
   - Component-level tests
   - Hook testing
   - Utility function tests
   - State management tests
   - Test coverage goals

2. **Integration Testing**:
   - Feature workflow tests
   - API integration tests
   - Authentication flow tests
   - Form submission tests
   - Navigation tests

3. **End-to-End Testing**:
   - Critical path testing
   - Role-based workflow testing
   - Cross-browser compatibility
   - Device compatibility
   - Network condition simulation

4. **Accessibility Testing**:
   - Automated accessibility checks
   - Screen reader testing
   - Keyboard navigation testing
   - Color contrast verification
   - Focus management testing

5. **Performance Testing**:
   - Load time benchmarking
   - Interaction responsiveness
   - Memory usage monitoring
   - Network payload analysis
   - Optimization recommendations

## Prompt 15: Deployment and DevOps Configuration

Prepare the application for production deployment:

1. **Build Configuration**:
   - Environment-specific builds
   - Feature flags
   - Build optimization
   - Source maps handling
   - Asset optimization

2. **CI/CD Pipeline**:
   - Automated testing in pipeline
   - Build verification
   - Deployment automation
   - Environment promotion workflow
   - Rollback capabilities

3. **Environment Configuration**:
   - Development setup
   - Testing environment
   - Staging configuration
   - Production hardening
   - Configuration management

4. **Monitoring Setup**:
   - Error tracking integration
   - Performance monitoring
   - User analytics
   - Uptime monitoring
   - Usage statistics

5. **Documentation**:
   - System architecture documentation
   - User manuals
   - Administrator guides
   - API documentation
   - Troubleshooting guides

## Prompt 16: Prison-Specific Features

Implement features specifically designed for the prison education context:

1. **Security Level Integration**:
   - Visual indicators for security classifications
   - Access restrictions based on security level
   - Facility section awareness
   - Movement schedule integration
   - Security concern flagging system

2. **Rehabilitation Tracking**:
   - Educational goal setting
   - Progress toward rehabilitation metrics
   - Skill acquisition tracking
   - Reintegration preparation tools
   - Success story showcasing

3. **Behavior Management Integration**:
   - Positive reinforcement system
   - Privilege earning visualization
   - Educational achievement recognition
   - Participation tracking
   - Improvement acknowledgment system

4. **Release Planning Tools**:
   - Education-to-release countdown
   - Certification completion planning
   - Post-release education continuation
   - Employment skill mapping
   - Education transcript preparation

5. **Facility Transfer Handling**:
   - Education record transfer
   - Course continuation planning
   - Credit transfer system
   - Enrollment status preservation
   - Educational history portability 

the ui must be modern profectional and beautiful top of the time