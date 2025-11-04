
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'lecturer' | 'admin';
  studentId?: string;
  department?: string;
  facialTemplate?: string;
  profileImage?: string;
  course?: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  register: (userData: RegisterData) => Promise<{ success: boolean; message?: string }>;
  updateUserProfile: (userData: Partial<User>) => Promise<void>;
  isLoading: boolean;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
  role: 'student' | 'lecturer' | 'admin';
  studentId?: string;
  department?: string;
  course?: string;
  facialTemplate?: string;
  employeeId?: string;
  specialization?: string;
  accessLevel?: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('Setting up auth state listener...');
    
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (event === 'SIGNED_OUT') {
          console.log('User signed out, clearing state');
          setSession(null);
          setUser(null);
          setIsLoading(false);
          return;
        }
        
        // Handle email confirmation and token refresh
        if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') {
          console.log('User session established:', event);
          setSession(session);
          
          if (session?.user) {
            console.log('User authenticated, creating user profile...');
            createUserFromSession(session.user);
          }
          setIsLoading(false);
          return;
        }
        
        setSession(session);
        
        if (session?.user) {
          console.log('User authenticated, creating user profile...');
          createUserFromSession(session.user);
        } else {
          console.log('No session, clearing user state');
          setUser(null);
        }
        setIsLoading(false);
      }
    );

    // Check for existing session
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
          setIsLoading(false);
          return;
        }
        
        console.log('Initial session check:', session?.user?.email);
        
        if (session?.user) {
          setSession(session);
          createUserFromSession(session.user);
        } else {
          setUser(null);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing auth:', error);
        setIsLoading(false);
      }
    };

    initializeAuth();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const createUserFromSession = (authUser: SupabaseUser) => {
    console.log('Creating user profile from session:', authUser.email);
    
    // Create user from auth data directly to avoid network issues
    const userData: User = {
      id: authUser.id,
      email: authUser.email || '',
      name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
      role: (authUser.user_metadata?.role as 'student' | 'lecturer' | 'admin') || 'student',
      studentId: authUser.user_metadata?.student_id,
      department: authUser.user_metadata?.department,
      course: authUser.user_metadata?.course,
      facialTemplate: authUser.user_metadata?.facial_template,
      profileImage: authUser.user_metadata?.facial_template,
      createdAt: authUser.created_at
    };
    
    setUser(userData);
    console.log('User profile created:', userData.name, userData.role);
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    console.log('Attempting login for:', email);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        
        if (error.message.includes('Email not confirmed')) {
          return { success: false, error: 'Please check your email and confirm your account before logging in.' };
        }
        
        if (error.message.includes('Invalid login credentials')) {
          return { success: false, error: 'Invalid email or password. Please try again.' };
        }
        
        return { success: false, error: error.message };
      }

      console.log('Login successful for:', email);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const register = async (userData: RegisterData): Promise<{ success: boolean; message?: string }> => {
    console.log('Attempting registration for:', userData.email, userData.role);
    
    try {
      // Generate employee ID for lecturers and admins if not provided
      if ((userData.role === 'lecturer' || userData.role === 'admin') && !userData.employeeId) {
        userData.employeeId = userData.role === 'lecturer' 
          ? `EMP${Math.floor(100000 + Math.random() * 900000)}`
          : `ADM${Math.floor(100000 + Math.random() * 900000)}`;
      }
      
      // Step 1: Create the user in Supabase Auth using standard signUp
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            name: userData.name,
            role: userData.role,
            student_id: userData.studentId,
            department: userData.department,
            course: userData.course,
            facial_template: null,
            employee_id: userData.employeeId,
            specialization: userData.specialization,
            access_level: userData.accessLevel || 'standard'
          }
        }
      });

      if (authError) {
        console.error('Registration auth error:', authError);
        
        if (authError.message.includes('User already registered')) {
          return { success: false, message: 'An account with this email already exists. Please try logging in instead.' };
        }
        
        if (authError.message.includes('signup is disabled')) {
          return { success: false, message: 'New registrations are currently disabled. Please contact an administrator.' };
        }
        
        return { success: false, message: authError.message };
      }

      if (!authData.user) {
        return { success: false, message: 'Failed to create user account.' };
      }

      // Only insert into profiles table - this is the only table we need based on quick-fix.sql
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          email: userData.email,
          name: userData.name,
          role: userData.role,
          student_id: userData.studentId,
          department: userData.department,
          course: userData.course
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        return { success: false, message: 'Failed to create user profile: ' + profileError.message };
      }
      
      // No need to insert into role-specific tables as they don't exist in the current schema
      // The quick-fix.sql shows only a profiles table is needed

      console.log('Registration successful for:', userData.email);
      return { success: true, message: 'Registration successful! You can now log in.' };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: "Registration failed. Please try again." };
    }
  };

  const updateUserProfile = async (userData: Partial<User>) => {
    if (!user) return;
    
    // Update user state immediately for responsive UI
    setUser(prev => prev ? { ...prev, ...userData } : null);
    console.log('User profile updated locally:', userData);
  };

  const logout = async () => {
    console.log('Logging out user...');
    try {
      // Clear local state immediately
      setUser(null);
      setSession(null);
      
      // Clear any local storage or session storage
      localStorage.removeItem('supabase.auth.token');
      sessionStorage.clear();
      
      // Sign out from Supabase with proper scope
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      
      if (error) {
        console.error('Error during logout:', error);
        // Even if there's an error, we continue with the logout process
      } else {
        console.log('Successfully logged out from Supabase');
      }
      
      // Navigate to home page without reload to trigger proper state update
      window.history.pushState({}, '', '/');
      
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      session, 
      login, 
      logout, 
      register, 
      updateUserProfile, 
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};
