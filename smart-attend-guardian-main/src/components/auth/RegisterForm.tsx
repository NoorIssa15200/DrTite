
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Camera, Lock, Mail, User, CheckCircle, AlertCircle } from "lucide-react";
import FacialCaptureComponent from "@/components/facial/FacialCaptureComponent";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: '',
    studentId: '',
    department: '',
    course: '',
    employeeId: '',
    specialization: '',
    accessLevel: 'standard'
  });
  const [facialTemplate, setFacialTemplate] = useState<string>('');
  const [showFacialCapture, setShowFacialCapture] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState<{
    type: 'success' | 'pending' | null;
    message: string;
  }>({ type: null, message: '' });
  
  const { register } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!facialTemplate) {
      toast({
        title: "Facial Data Required",
        description: "Please capture your facial data to complete registration.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const result = await register({
        ...formData,
        role: formData.role as 'student' | 'lecturer' | 'admin',
        facialTemplate
      });
      
      if (result.success) {
        if (result.message && result.message.includes('check your email')) {
          // Email confirmation required
          setRegistrationStatus({
            type: 'pending',
            message: result.message
          });
          toast({
            title: "Registration Successful",
            description: "Please check your email to confirm your account.",
          });
        } else {
          // User is logged in immediately (local development)
          setRegistrationStatus({
            type: 'success',
            message: result.message || 'Registration successful! You are now logged in.'
          });
          toast({
            title: "Registration Successful",
            description: "Welcome to the AI Attendance System!",
          });
        }
      } else {
        toast({
          title: "Registration Failed",
          description: result.message || "Registration error occurred.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: "Registration Failed",
        description: "An unexpected error occurred during registration.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFacialCapture = (template: string) => {
    setFacialTemplate(template);
    setShowFacialCapture(false);
    
    toast({
      title: "Facial Data Captured",
      description: "Your facial template has been successfully recorded.",
    });
  };

  if (registrationStatus.type) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className={`p-3 rounded-lg ${
              registrationStatus.type === 'success' ? 'bg-green-600' : 'bg-blue-600'
            }`}>
              {registrationStatus.type === 'success' ? (
                <CheckCircle className="h-8 w-8 text-white" />
              ) : (
                <AlertCircle className="h-8 w-8 text-white" />
              )}
            </div>
          </div>
          <CardTitle className="text-2xl text-center">
            {registrationStatus.type === 'success' ? 'Welcome!' : 'Check Your Email'}
          </CardTitle>
          <CardDescription className="text-center">
            {registrationStatus.message}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {registrationStatus.type === 'pending' && (
              <div className="text-center text-sm text-gray-600 space-y-2">
                <p>We've sent a confirmation link to:</p>
                <p className="font-medium text-blue-600">{formData.email}</p>
                <p>Click the link in your email to automatically log in and access the system.</p>
              </div>
            )}
            
            <Button
              onClick={onSwitchToLogin}
              className="w-full"
            >
              {registrationStatus.type === 'success' ? 'Continue' : 'Go to Login'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="space-y-1">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-lg">
            <Camera className="h-8 w-8 text-white" />
          </div>
        </div>
        <CardTitle className="text-2xl text-center">Register</CardTitle>
        <CardDescription className="text-center">
          Create your account for AI Attendance System
        </CardDescription>
      </CardHeader>
      <CardContent>
        {showFacialCapture ? (
          <FacialCaptureComponent 
            onCapture={handleFacialCapture}
            onCancel={() => setShowFacialCapture(false)}
          />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password (minimum 6 characters)"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({...prev, password: e.target.value}))}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select onValueChange={(value) => setFormData(prev => ({...prev, role: value}))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="lecturer">Lecturer</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.role === 'student' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="studentId">Student ID</Label>
                  <Input
                    id="studentId"
                    type="text"
                    placeholder="Enter your student ID"
                    value={formData.studentId}
                    onChange={(e) => setFormData(prev => ({...prev, studentId: e.target.value}))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="course">Course</Label>
                  <Input
                    id="course"
                    type="text"
                    placeholder="Enter your course"
                    value={formData.course}
                    onChange={(e) => setFormData(prev => ({...prev, course: e.target.value}))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    type="text"
                    placeholder="Enter your department"
                    value={formData.department}
                    onChange={(e) => setFormData(prev => ({...prev, department: e.target.value}))}
                    required
                  />
                </div>
              </>
            )}

            {formData.role === 'lecturer' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="employeeId">Employee ID</Label>
                  <Input
                    id="employeeId"
                    type="text"
                    placeholder="Enter your employee ID"
                    value={formData.employeeId}
                    onChange={(e) => setFormData(prev => ({...prev, employeeId: e.target.value}))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    type="text"
                    placeholder="Enter your department"
                    value={formData.department}
                    onChange={(e) => setFormData(prev => ({...prev, department: e.target.value}))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialization">Specialization</Label>
                  <Input
                    id="specialization"
                    type="text"
                    placeholder="Enter your specialization"
                    value={formData.specialization}
                    onChange={(e) => setFormData(prev => ({...prev, specialization: e.target.value}))}
                  />
                </div>
              </>
            )}

            {formData.role === 'admin' && (
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  type="text"
                  placeholder="Enter your employee ID"
                  value={formData.employeeId}
                  onChange={(e) => setFormData(prev => ({...prev, employeeId: e.target.value}))}
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Facial Recognition Setup</Label>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowFacialCapture(true)}
                className="w-full"
              >
                <Camera className="mr-2 h-4 w-4" />
                {facialTemplate ? "Facial Data Captured ✓" : "Capture Facial Data"}
              </Button>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || !formData.role || !facialTemplate}
            >
              {isLoading ? "Creating Account..." : "Register"}
            </Button>
          </form>
        )}
        
        {!showFacialCapture && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <Button
                variant="link"
                onClick={onSwitchToLogin}
                className="p-0 h-auto text-blue-600"
              >
                Sign in here
              </Button>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RegisterForm;
