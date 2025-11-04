ximport { adminRegistry } from './AdminConfig';
import { User } from '../../models/User';
import { Student } from '../../models/Student';
import { ORM } from '../orm';

/**
 * Register all models with the admin panel
 */
export function registerModels() {
  // Register User model
  adminRegistry.register(User, {
    displayName: 'Users',
    listDisplay: ['id', 'email', 'firstName', 'lastName', 'isActive'],
    searchFields: ['email', 'firstName', 'lastName'],
    fieldsets: [
      {
        title: 'User Information',
        fields: ['email', 'firstName', 'lastName', 'password']
      },
      {
        title: 'Status',
        fields: ['isActive', 'isStaff', 'lastLogin']
      }
    ]
  });

  // Register Student model
  adminRegistry.register(Student, {
    displayName: 'Students',
    listDisplay: ['id', 'studentId', 'program', 'year', 'gpa', 'isActive'],
    searchFields: ['studentId', 'program'],
    fieldsets: [
      {
        title: 'Student Information',
        fields: ['userId', 'studentId', 'program', 'year']
      },
      {
        title: 'Academic Information',
        fields: ['gpa', 'enrollmentDate', 'graduationDate']
      },
      {
        title: 'Status',
        fields: ['isActive']
      }
    ]
  });

  // Initialize the database with example data
  initializeExampleData();
}

/**
 * Initialize the database with example data if it's empty
 */
async function initializeExampleData() {
  try {
    // Check if we already have users
    const userCount = await User.objects.count();
    
    if (userCount === 0) {
      // Create example users
      await User.createUser({
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
        password: 'password123',
        isActive: true,
        isStaff: true
      });
      
      const user = await User.createUser({
        email: 'student@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
        isActive: true,
        isStaff: false
      });
      
      // Create example student
      await Student.create({
        userId: user.id,
        studentId: 'STU001',
        program: 'Computer Science',
        year: 2,
        gpa: 3.8,
        enrollmentDate: new Date(),
        isActive: true
      });
      
      console.log('Example data initialized successfully');
    }
  } catch (error) {
    console.error('Error initializing example data:', error);
  }
}