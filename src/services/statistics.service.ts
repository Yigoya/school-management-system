import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

/**
 * Service for generating statistics and analytics
 */
export class StatisticsService {
  /**
   * Get enrollment statistics
   * @returns Enrollment statistics data
   */
  static async getEnrollmentStats(): Promise<any> {
    try {
      // Get total counts
      const totalStudents = await prisma.student.count();
      const totalTeachers = await prisma.teacher.count();
      const totalCourses = await prisma.course.count();
      
      // Get course enrollment stats
      const courses = await prisma.course.findMany({
        select: {
          id: true,
          name: true,
          _count: {
            select: {
              enrollments: true,
            },
          },
        },
        orderBy: {
          enrollments: {
            _count: 'desc',
          },
        },
        take: 10,
      });
      
      // Get enrollment trends (last 6 months)
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      
      const enrollmentTrends = await prisma.enrollment.groupBy({
        by: ['createdAt'],
        _count: {
          id: true,
        },
        where: {
          createdAt: {
            gte: sixMonthsAgo,
          },
        },
        orderBy: {
          createdAt: 'asc',
        },
      });
      
      // Format the result
      const formattedCourses = courses.map(course => ({
        id: course.id,
        name: course.name,
        studentCount: course._count.enrollments,
      }));
      
      // Group enrollments by month
      const enrollmentsByMonth: Record<string, number> = {};
      enrollmentTrends.forEach(item => {
        const month = new Date(item.createdAt).toISOString().substring(0, 7); // YYYY-MM format
        if (!enrollmentsByMonth[month]) {
          enrollmentsByMonth[month] = 0;
        }
        enrollmentsByMonth[month] += item._count.id;
      });
      
      const formattedTrends = Object.keys(enrollmentsByMonth).map(month => ({
        month,
        count: enrollmentsByMonth[month],
      }));
      
      return {
        totalStudents,
        totalTeachers,
        totalCourses,
        topCourses: formattedCourses,
        enrollmentTrends: formattedTrends,
      };
    } catch (error) {
      logger.error(`Error getting enrollment statistics: ${(error as Error).message}`);
      throw error;
    }
  }
  
  /**
   * Get performance statistics
   * @returns Performance statistics data
   */
  static async getPerformanceStats(): Promise<any> {
    try {
      // Get overall grade distribution
      const grades = await prisma.grade.groupBy({
        by: ['grade'],
        _count: {
          id: true,
        },
      });
      
      // Get attendance statistics
      const attendance = await prisma.attendance.groupBy({
        by: ['status'],
        _count: {
          id: true,
        },
      });
      
      // Get top performing courses (by average grade)
      const coursesWithGrades = await prisma.course.findMany({
        select: {
          id: true,
          name: true,
          grades: {
            select: {
              marks: true,
            },
          },
        },
      });
      
      // Calculate average grade for each course
      const coursePerformance = coursesWithGrades
        .map(course => {
          const totalMarks = course.grades.reduce((sum, grade) => sum + grade.marks, 0);
          const avgMarks = course.grades.length > 0 ? totalMarks / course.grades.length : 0;
          return {
            id: course.id,
            name: course.name,
            averageMarks: avgMarks,
            totalGrades: course.grades.length,
          };
        })
        .filter(course => course.totalGrades > 0) // Only include courses with grades
        .sort((a, b) => b.averageMarks - a.averageMarks) // Sort by average marks (desc)
        .slice(0, 10); // Get top 10
      
      // Format the results
      const gradeDistribution = grades.map(item => ({
        grade: item.grade,
        count: item._count.id,
      }));
      
      const attendanceDistribution = attendance.map(item => ({
        status: item.status,
        count: item._count.id,
      }));
      
      // Calculate overall attendance rate
      const totalAttendance = attendanceDistribution.reduce((sum, item) => sum + item.count, 0);
      const presentCount = attendanceDistribution.find(item => item.status === 'PRESENT')?.count || 0;
      const attendanceRate = totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 0;
      
      return {
        gradeDistribution,
        attendanceDistribution,
        attendanceRate,
        coursePerformance,
      };
    } catch (error) {
      logger.error(`Error getting performance statistics: ${(error as Error).message}`);
      throw error;
    }
  }
  
  /**
   * Get inmate education statistics
   * @returns Inmate education statistics data
   */
  static async getInmateEducationStats(): Promise<any> {
    try {
      // Get total count of inmates enrolled in education
      const totalEnrolled = await prisma.student.count({
        where: {
          isInmate: true,
        },
      });
      
      // Get enrollment by facility section
      const enrollmentBySection = await prisma.student.groupBy({
        by: ['facilitySection'],
        _count: {
          id: true,
        },
        where: {
          isInmate: true,
        },
      });
      
      // Get course completion statistics
      const completedCourses = await prisma.grade.count({
        where: {
          student: {
            isInmate: true,
          },
          status: 'COMPLETED',
        },
      });
      
      // Get total courses enrolled by inmates
      const totalCourses = await prisma.enrollment.count({
        where: {
          student: {
            isInmate: true,
          },
        },
      });
      
      // Get top courses by inmate enrollment
      const topCourses = await prisma.course.findMany({
        select: {
          id: true,
          name: true,
          enrollments: {
            where: {
              student: {
                isInmate: true,
              },
            },
            select: {
              id: true,
            },
          },
        },
        orderBy: {
          enrollments: {
            _count: 'desc',
          },
        },
        take: 5,
      });
      
      // Format section data
      const formattedSections = enrollmentBySection.map(section => ({
        section: section.facilitySection || 'Unknown',
        count: section._count.id,
      }));
      
      // Format top courses
      const formattedCourses = topCourses.map(course => ({
        id: course.id,
        name: course.name,
        enrollmentCount: course.enrollments.length,
      }));
      
      // Calculate completion rate
      const completionRate = totalCourses > 0 ? (completedCourses / totalCourses) * 100 : 0;
      
      return {
        totalEnrolled,
        enrollmentBySection: formattedSections,
        courseCompletion: {
          completed: completedCourses,
          total: totalCourses,
          completionRate,
        },
        topCourses: formattedCourses,
      };
    } catch (error) {
      logger.error(`Error getting inmate education statistics: ${(error as Error).message}`);
      throw error;
    }
  }
  
  /**
   * Get teacher performance statistics
   * @returns Teacher performance statistics data
   */
  static async getTeacherStats(): Promise<any> {
    try {
      // Get teachers with their courses and student counts
      const teachers = await prisma.teacher.findMany({
        select: {
          id: true,
          user: {
            select: {
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          courses: {
            select: {
              id: true,
              name: true,
              _count: {
                select: {
                  enrollments: true,
                },
              },
            },
          },
        },
      });
      
      // Get teachers with grade information
      const teachersWithGrades = await prisma.teacher.findMany({
        select: {
          id: true,
          courses: {
            select: {
              grades: {
                select: {
                  marks: true,
                },
              },
            },
          },
        },
      });
      
      // Calculate student count and average grades for each teacher
      const teacherStats = teachers.map(teacher => {
        // Calculate total students
        const totalStudents = teacher.courses.reduce((sum, course) => sum + course._count.enrollments, 0);
        
        // Find matching teacher in grades data
        const teacherGrades = teachersWithGrades.find(t => t.id === teacher.id);
        
        // Calculate average grades across all courses
        let totalMarks = 0;
        let totalGrades = 0;
        
        if (teacherGrades) {
          teacherGrades.courses.forEach(course => {
            course.grades.forEach(grade => {
              totalMarks += grade.marks;
              totalGrades++;
            });
          });
        }
        
        const averageGrade = totalGrades > 0 ? totalMarks / totalGrades : 0;
        
        return {
          id: teacher.id,
          name: teacher.user?.profile 
            ? `${teacher.user.profile.firstName} ${teacher.user.profile.lastName}`
            : 'Unknown',
          totalCourses: teacher.courses.length,
          totalStudents,
          averageGrade: averageGrade.toFixed(2),
        };
      });
      
      // Sort by student count (desc)
      teacherStats.sort((a, b) => b.totalStudents - a.totalStudents);
      
      return {
        teacherStats,
        topTeachers: teacherStats.slice(0, 10),
      };
    } catch (error) {
      logger.error(`Error getting teacher statistics: ${(error as Error).message}`);
      throw error;
    }
  }
} 