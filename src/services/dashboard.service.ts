import { PrismaClient, UserRole, Prisma, Attendance } from '@prisma/client';
import { performance } from 'perf_hooks';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

// Define types for dashboard response
interface AdminDashboard {
  totalStudents: number;
  totalCourses: number;
  totalStaff: number;
  recentRegistrations: any[];
  lowAttendance: any[];
}

interface TeacherDashboard {
  teacherName: string;
  assignedCourses: any[];
  recentGrades: any[];
  lowAttendanceStudents: any[];
}

interface StudentDashboard {
  studentName: string;
  enrolledCourses: any[];
  recentGrades: any[];
  upcomingExams: any[];
}

type DashboardData = AdminDashboard | TeacherDashboard | StudentDashboard;

/**
 * Service for dashboard data
 */
export class DashboardService {
  /**
   * Get dashboard data based on user role
   * @param userId User ID
   * @param role User role
   * @param language User's preferred language
   * @returns Role-specific dashboard data
   */
  static async getDashboardData(userId: string, role: string, language: string = 'ENGLISH'): Promise<DashboardData> {
    const startTime = performance.now();
    
    try {
      let dashboardData: DashboardData;
      
      // Get role-specific data
      switch (role) {
        case UserRole.ADMIN:
          dashboardData = await this.getAdminDashboard();
          break;
        case UserRole.TEACHER:
          dashboardData = await this.getTeacherDashboard(userId);
          break;
        case UserRole.STUDENT:
          dashboardData = await this.getStudentDashboard(userId);
          break;
        default:
          throw new Error('Invalid role');
      }
      
      const endTime = performance.now();
      const executionTime = endTime - startTime;
      
      logger.info(`Dashboard data fetched in ${executionTime.toFixed(2)}ms for role ${role}`, {
        action: 'DASHBOARD_FETCH',
        userId,
        role,
        executionTime
      });
      
      // Add performance metrics in development mode
      if (process.env.NODE_ENV !== 'production') {
        (dashboardData as any)._meta = {
          executionTime: `${executionTime.toFixed(2)}ms`
        };
      }
      
      return dashboardData;
    } catch (error) {
      logger.error(`Error fetching dashboard data: ${(error as Error).message}`);
      throw error;
    }
  }
  
  /**
   * Get admin dashboard data
   * @returns Admin dashboard data
   */
  private static async getAdminDashboard(): Promise<AdminDashboard> {
    const [
      totalStudents,
      totalCourses,
      totalStaff,
      recentRegistrations,
      lowAttendance
    ] = await Promise.all([
      // Total students
      prisma.student.count(),
      
      // Total courses
      prisma.course.count(),
      
      // Total staff (teachers + admin)
      prisma.user.count({
        where: {
          OR: [
            { role: UserRole.TEACHER },
            { role: UserRole.ADMIN }
          ]
        }
      }),
      
      // Recent registrations (last 10)
      prisma.student.findMany({
        take: 10,
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          user: {
            select: {
              email: true,
              profile: true
            }
          }
        }
      }),
      
      // Courses with low attendance
      this.getLowAttendanceCourses()
    ]);
    
    return {
      totalStudents,
      totalCourses,
      totalStaff,
      recentRegistrations: recentRegistrations.map(student => ({
        id: student.id,
        email: student.user.email,
        name: student.user.profile ? `${student.user.profile.firstName} ${student.user.profile.lastName}` : 'Unknown',
        registrationId: student.registrationId,
        enrollmentDate: student.enrollmentDate
      })),
      lowAttendance
    };
  }
  
  /**
   * Get teacher dashboard data
   * @param teacherId Teacher ID
   * @returns Teacher dashboard data
   */
  private static async getTeacherDashboard(teacherId: string): Promise<TeacherDashboard> {
    const teacher = await prisma.teacher.findUnique({
      where: { userId: teacherId },
      include: { 
        user: {
          include: {
            profile: true
          }
        } 
      }
    });
    
    if (!teacher) {
      throw new Error('Teacher not found');
    }
    
    const [
      assignedCourses,
      recentGrades,
      lowAttendanceStudents
    ] = await Promise.all([
      // Assigned courses
      prisma.course.findMany({
        where: { teacherId: teacher.id },
        include: {
          _count: {
            select: { enrollments: true }
          }
        }
      }),
      
      // Recent grades given by teacher
      prisma.grade.findMany({
        where: { teacherId: teacher.id },
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            include: {
              user: {
                include: {
                  profile: true
                }
              }
            }
          },
          course: true
        }
      }),
      
      // Students with low attendance in teacher's courses
      this.getLowAttendanceStudentsByTeacher(teacher.id)
    ]);
    
    return {
      teacherName: teacher.user.profile ? `${teacher.user.profile.firstName} ${teacher.user.profile.lastName}` : 'Unknown',
      assignedCourses: assignedCourses.map(course => ({
        id: course.id,
        code: course.code,
        name: course.name,
        studentCount: course._count.enrollments
      })),
      recentGrades: recentGrades.map(grade => ({
        id: grade.id,
        studentName: grade.student.user.profile ? `${grade.student.user.profile.firstName} ${grade.student.user.profile.lastName}` : 'Unknown',
        courseName: grade.course.name,
        grade: grade.grade,
        marks: grade.marks,
        date: grade.createdAt
      })),
      lowAttendanceStudents
    };
  }
  
  /**
   * Get student dashboard data
   * @param studentId Student ID
   * @returns Student dashboard data
   */
  private static async getStudentDashboard(studentId: string): Promise<StudentDashboard> {
    const student = await prisma.student.findUnique({
      where: { userId: studentId },
      include: { 
        user: {
          include: {
            profile: true
          }
        } 
      }
    });
    
    if (!student) {
      throw new Error('Student not found');
    }
    
    const [
      enrolledCourses,
      recentGrades,
      upcomingExams
    ] = await Promise.all([
      // Enrolled courses
      prisma.enrollment.findMany({
        where: { studentId: student.id },
        include: {
          course: {
            include: {
              teacher: {
                include: {
                  user: {
                    include: {
                      profile: true
                    }
                  }
                }
              }
            }
          }
        }
      }),
      
      // Recent grades for student
      prisma.grade.findMany({
        where: { studentId: student.id },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          course: true,
          teacher: {
            include: {
              user: {
                include: {
                  profile: true
                }
              }
            }
          }
        }
      }),
      
      // Upcoming exams for enrolled courses
      this.getUpcomingExamsForStudent(student.id)
    ]);
    
    return {
      studentName: student.user.profile ? `${student.user.profile.firstName} ${student.user.profile.lastName}` : 'Unknown',
      enrolledCourses: enrolledCourses.map(enrollment => ({
        id: enrollment.course.id,
        code: enrollment.course.code,
        name: enrollment.course.name,
        teacher: enrollment.course.teacher.user.profile ? 
          `${enrollment.course.teacher.user.profile.firstName} ${enrollment.course.teacher.user.profile.lastName}` : 
          'Unknown'
      })),
      recentGrades: recentGrades.map(grade => ({
        id: grade.id,
        courseName: grade.course.name,
        grade: grade.grade,
        marks: grade.marks,
        teacherName: grade.teacher.user.profile ? 
          `${grade.teacher.user.profile.firstName} ${grade.teacher.user.profile.lastName}` : 
          'Unknown',
        date: grade.createdAt
      })),
      upcomingExams
    };
  }
  
  /**
   * Get courses with low attendance
   * @returns Courses with attendance below 70%
   */
  private static async getLowAttendanceCourses(): Promise<any[]> {
    // Get all courses with attendance counts
    const courses = await prisma.course.findMany({
      include: {
        attendances: {
          select: {
            status: true
          }
        }
      }
    });
    
    // Calculate attendance rate for each course
    const coursesWithAttendanceRate = courses.map(course => {
      if (course.attendances.length === 0) return null;
      
      const totalAttendances = course.attendances.length;
      const presentCount = course.attendances.filter(a => a.status === 'PRESENT').length;
      const attendanceRate = (presentCount / totalAttendances) * 100;
      
      return {
        id: course.id,
        code: course.code,
        name: course.name,
        attendanceRate,
        totalAttendances
      };
    })
    .filter(course => course !== null && course.attendanceRate < 70 && course.totalAttendances >= 5)
    .sort((a, b) => (a?.attendanceRate || 0) - (b?.attendanceRate || 0));
    
    return coursesWithAttendanceRate.filter(Boolean);
  }
  
  /**
   * Get students with low attendance for a teacher
   * @param teacherId Teacher ID
   * @returns Students with attendance below 70% in teacher's courses
   */
  private static async getLowAttendanceStudentsByTeacher(teacherId: string): Promise<any[]> {
    // Get all attendances for teacher's courses
    const attendances = await prisma.attendance.findMany({
      where: {
        teacherId
      },
      include: {
        student: {
          include: {
            user: {
              include: {
                profile: true
              }
            }
          }
        },
        course: true
      }
    });
    
    // Group attendances by student
    const attendanceByStudent: Record<string, {
      student: any;
      attendances: any[];
      courses: Set<string>;
    }> = {};
    
    attendances.forEach(attendance => {
      const studentId = attendance.studentId;
      if (!attendanceByStudent[studentId]) {
        attendanceByStudent[studentId] = {
          student: attendance.student,
          attendances: [],
          courses: new Set()
        };
      }
      
      attendanceByStudent[studentId].attendances.push(attendance);
      attendanceByStudent[studentId].courses.add(attendance.courseId);
    });
    
    // Calculate attendance rate for each student
    const studentsWithLowAttendance = Object.values(attendanceByStudent)
      .map((data) => {
        const totalAttendances = data.attendances.length;
        if (totalAttendances < 5) return null; // Ignore students with few records
        
        const presentCount = data.attendances.filter((a: Attendance) => a.status === 'PRESENT').length;
        const attendanceRate = (presentCount / totalAttendances) * 100;
        
        // Only include students with attendance below 70%
        if (attendanceRate >= 70) return null;
        
        return {
          id: data.student.id,
          name: data.student.user.profile ? 
            `${data.student.user.profile.firstName} ${data.student.user.profile.lastName}` : 
            'Unknown',
          registrationId: data.student.registrationId,
          attendanceRate,
          courseCount: data.courses.size,
          lastAttendance: data.attendances
            .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]?.date
        };
      })
      .filter(Boolean)
      .sort((a: any, b: any) => a.attendanceRate - b.attendanceRate);
    
    return studentsWithLowAttendance;
  }
  
  /**
   * Get upcoming exams for a student
   * @param studentId Student ID
   * @returns List of upcoming exams
   */
  private static async getUpcomingExamsForStudent(studentId: string): Promise<any[]> {
    // Get student's enrolled courses
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId },
      select: { courseId: true }
    });
    
    const courseIds = enrollments.map(e => e.courseId);
    
    // Get upcoming exams for these courses
    const today = new Date();
    const upcomingExams = await prisma.exam.findMany({
      where: {
        courseId: { in: courseIds },
        date: { gte: today }
      },
      include: {
        course: true,
        invigilator: {
          include: {
            user: {
              include: {
                profile: true
              }
            }
          }
        }
      },
      orderBy: { date: 'asc' },
      take: 5
    });
    
    return upcomingExams.map(exam => ({
      id: exam.id,
      courseName: exam.course.name,
      date: exam.date,
      time: exam.time,
      location: exam.location,
      type: exam.type,
      invigilator: exam.invigilator.user.profile ? 
        `${exam.invigilator.user.profile.firstName} ${exam.invigilator.user.profile.lastName}` : 
        'Unknown'
    }));
  }
} 