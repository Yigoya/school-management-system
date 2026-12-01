# School Management System API

A comprehensive School and College Management System for a prison institution using Node.js, Express, TypeScript, and PostgreSQL.

## Overview

This system provides a backend API for managing educational activities within a prison institution, supporting multiple languages (Amharic, English, Afan Oromo) and handling sensitive inmate data.

## Key Features

- JWT-based authentication with refresh tokens
- Role-based access control (RBAC) with three user roles: Admin, Teacher, Student
- Password hashing with bcrypt
- Encryption for sensitive inmate data
- Multilingual support
- Comprehensive logging
- Input validation with Joi
- File upload capabilities
- API documentation with Swagger

## Tech Stack

- Node.js & Express
- TypeScript
- PostgreSQL with Prisma ORM
- JWT for authentication
- bcrypt for password hashing
- Joi for validation
- Winston for logging
- Swagger for API documentation

## Features

- **User Management**: Registration, authentication, and authorization
- **Role-based Access Control**: Admin, Teacher, and Student roles with appropriate permissions
- **Course Management**: Create, update, assign, and manage courses
- **Grade Management**: Record and manage student grades
- **Attendance Tracking**: Track student attendance for courses
- **Exam Management**: Schedule and manage exams
- **Reports and Statistics**: Generate detailed reports and statistics
- **Admin Management**: Manage administrators and system settings
- **Dashboard**: Role-specific dashboards with key metrics and notifications

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login a user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout a user
- `POST /api/v1/auth/logout-all` - Logout from all devices
- `POST /api/v1/auth/change-password` - Change user password

### Users and Students
- Various endpoints for managing user accounts and student records
- Support for inmate-specific data

### Courses and Education
- Course management
- Grade tracking
- Attendance records
- Exam management

### Reports and Statistics
- `POST /api/v1/reports` - Create custom reports
- `GET /api/v1/reports` - Get all reports
- `GET /api/v1/reports/:id` - Get report by ID
- Various statistics endpoints for academic performance

## Admin Management

The admin management module provides functionality for managing admin accounts with varying levels of permissions and configuring system settings.

### Super-Admin Privileges

- The system supports a special "Super-Admin" role which is a subset of the Admin role with additional privileges
- Only Super-Admins can create other admin accounts or modify system settings
- Super-Admins can configure system-wide settings like academic calendars and grading scales

### Admin API Endpoints

#### Admin Management
- `POST /api/v1/admin/admins` - Create a new admin (Super-Admin only)
- `GET /api/v1/admin/admins` - Get all admins (Super-Admin only)
- `GET /api/v1/admin/admins/:id` - Get admin by ID (Super-Admin only)
- `PUT /api/v1/admin/admins/:id` - Update admin (Super-Admin only)
- `DELETE /api/v1/admin/admins/:id` - Delete admin (Super-Admin only)

#### System Settings
- `POST /api/v1/admin/settings` - Update system settings (Super-Admin only)
- `GET /api/v1/admin/settings` - Get all settings (Admin role)
- `GET /api/v1/admin/settings/:key` - Get settings by key (Admin role)
- `POST /api/v1/admin/settings/initialize` - Initialize default settings (Super-Admin only)

### Admin Database Schema

The admin management module uses two main database tables:

1. `admins` - Stores admin user data
   - `id` - UUID primary key
   - `userId` - References users.id
   - `isSuperAdmin` - Boolean indicating Super-Admin status
   - `permissions` - JSON object with modules and actions
   - `createdAt`, `updatedAt` - Timestamps

2. `settings` - Stores system settings
   - `id` - UUID primary key
   - `key` - Unique setting identifier (e.g., academic_calendar, grading_scale)
   - `value` - JSON object with configuration values
   - `createdAt`, `updatedAt` - Timestamps

### Security and Auditability

- All admin actions are logged to `logs/admin.log` for auditing purposes
- Super-Admin actions require additional authentication
- Access is restricted through middleware validation

### Default System Settings

The system initializes with default settings for:
- Academic calendar with semesters
- Grading scale with letter grades and GPA values

## Installation

1. Clone the repository
   ```
   git clone https://github.com/yourusername/school-management-system.git
   cd school-management-system
   ```

2. Install dependencies
   ```
   npm install
   ```

3. Set up environment variables by creating a `.env` file (see `.env.example`)

4. Run database migrations
   ```
   npx prisma migrate dev
   ```

5. Start the development server
   ```
   npm run dev
   ```

## API Documentation

The API is documented using Swagger. After starting the server, visit:

```
http://localhost:3000/api-docs
```

The following API endpoints are available:

- **Authentication**: Registration, login, password reset
- **Courses**: CRUD operations for courses
- **Students**: CRUD operations for students
- **Teachers**: CRUD operations for teachers
- **Grades**: Record and retrieve grades
- **Attendance**: Record and retrieve attendance
- **Exams**: Schedule and manage exams
- **Reports**: Generate various reports
- **Statistics**: Get system statistics
- **Admin Management**: Manage administrators and permissions
- **System Settings**: Configure system-wide settings
- **Dashboard**: Get role-specific dashboard data and manage notifications
- **Document Management**: Upload, download, and manage student documents

## Testing

### Postman Collections

The repository includes Postman collections for testing all API endpoints:

- **Authentication**: `/postman/auth.postman_collection.json`
- **Course Management**: `/postman/courses.postman_collection.json`
- **Grade Management**: `/postman/grades.postman_collection.json`
- **Attendance Tracking**: `/postman/attendance.postman_collection.json`
- **Exam Management**: `/postman/exams.postman_collection.json`
- **Report Generation**: `/postman/reports.postman_collection.json`
- **Statistics**: `/postman/statistics.postman_collection.json`
- **Admin Management**: `/postman/admin-management.postman_collection.json`
- **Dashboard**: `/postman/dashboard.postman_collection.json`
- **Document Management**: `/postman/document_endpoints.json`

## License

This project is licensed under the MIT License - see the LICENSE file for details.

### Dashboard

The dashboard module provides role-specific views with important information and notifications:

- Admin dashboard shows total students, courses, staff, recent registrations, and courses with low attendance
- Teacher dashboard displays assigned courses, recent grades, and students with low attendance
- Student dashboard shows enrolled courses, recent grades, and upcoming exams

### Document Management

The document management module provides secure storage and retrieval of student-related documents:

#### Features

- Secure upload, download, and management of student documents
- Role-based access control (Admin only)
- Support for different document types (certificates, transcripts, parole documents)
- File validation (PDF only, 5MB size limit)
- Detailed audit logging of all document operations

#### Document Types

- **Certificate**: Educational certificates earned by students
- **Transcript**: Academic transcripts showing course performance
- **Parole**: Documents related to parole hearings and decisions

#### API Endpoints

- `POST /api/v1/documents` - Upload a new document (Admin only)
- `GET /api/v1/documents/:id` - Download a document by ID (Admin only)
- `GET /api/v1/documents/student/:studentId` - List all documents for a student (Admin only)
- `DELETE /api/v1/documents/:id` - Delete a document (Admin only)

#### Security

- All document operations are restricted to administrators
- All document access is logged for audit purposes
- Files are stored securely on the server with proper access controls
- Document operations are recorded in a dedicated log file (`logs/document-*.log`) 