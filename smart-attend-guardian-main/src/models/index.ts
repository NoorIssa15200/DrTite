// Models index - exports all models and initializes ORM
import { initORM, migrate } from '../lib/orm';

// Import all models to register them
export { User } from './User';
export { Student } from './Student';

// Initialize the ORM and run migrations
export async function initializeDatabase(): Promise<void> {
  try {
    console.log('Initializing Django-like ORM...');
    
    // Initialize the ORM
    await initORM('SmartAttendGuardianDB');
    
    // Run migrations to create tables
    await migrate();
    
    console.log('Database initialized successfully!');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

// Export ORM utilities for direct use
export { 
  orm, 
  initORM, 
  migrate, 
  rollback, 
  fields, 
  Model, 
  registerModel,
  transaction,
  inspectDatabase
} from '../lib/orm';

// Re-export field types for convenience
export { 
  CharField, 
  IntegerField, 
  BooleanField, 
  DateTimeField, 
  EmailField, 
  ForeignKey 
} from '../lib/orm/fields';