
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Camera, User, Mail, BookOpen, IdCard } from "lucide-react";
import FacialCaptureComponent from "@/components/facial/FacialCaptureComponent";

interface AddStudentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onStudentAdded: () => void;
}

const AddStudentForm: React.FC<AddStudentFormProps> = ({ isOpen, onClose, onStudentAdded }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    studentId: '',
    course: ''
  });
  const [facialTemplate, setFacialTemplate] = useState<string>('');
  const [showFacialCapture, setShowFacialCapture] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!facialTemplate) {
      toast({
        title: "Facial Data Required",
        description: "Please capture the student's facial data.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      
      if (existingUsers.find((u: any) => u.email === formData.email)) {
        toast({
          title: "Email Already Exists",
          description: "A user with this email already exists.",
          variant: "destructive",
        });
        return;
      }

      if (existingUsers.find((u: any) => u.studentId === formData.studentId)) {
        toast({
          title: "Student ID Already Exists",
          description: "A student with this ID already exists.",
          variant: "destructive",
        });
        return;
      }

      const newStudent = {
        ...formData,
        id: Date.now().toString(),
        role: 'student',
        facialTemplate,
        profileImage: facialTemplate,
        createdAt: new Date().toISOString()
      };

      existingUsers.push(newStudent);
      localStorage.setItem('users', JSON.stringify(existingUsers));
      
      toast({
        title: "Student Added",
        description: "Student has been successfully added to the system.",
      });
      
      // Reset form
      setFormData({
        email: '',
        password: '',
        name: '',
        studentId: '',
        course: ''
      });
      setFacialTemplate('');
      onStudentAdded();
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add student.",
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
      description: "Student's facial template has been recorded.",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Student</DialogTitle>
        </DialogHeader>
        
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
                  placeholder="Enter student's full name"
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
                  placeholder="Enter student's email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Temporary Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter temporary password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({...prev, password: e.target.value}))}
                required
                minLength={8}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentId">Student ID</Label>
              <div className="relative">
                <IdCard className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="studentId"
                  type="text"
                  placeholder="Enter student ID"
                  value={formData.studentId}
                  onChange={(e) => setFormData(prev => ({...prev, studentId: e.target.value}))}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="course">Course</Label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="course"
                  type="text"
                  placeholder="e.g., Computer Science"
                  value={formData.course}
                  onChange={(e) => setFormData(prev => ({...prev, course: e.target.value}))}
                  className="pl-10"
                  required
                />
              </div>
            </div>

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

            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={isLoading || !facialTemplate}
              >
                {isLoading ? "Adding..." : "Add Student"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AddStudentForm;
