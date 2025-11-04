
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, UserPlus, Edit, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import AddStudentForm from "@/components/admin/AddStudentForm";

interface Student {
  id: string;
  name: string;
  email: string;
  student_id?: string;
  department?: string;
  course?: string;
  profile_image?: string;
  created_at: string;
}

const StudentList = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.department?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredStudents(filtered);
    } else {
      setFilteredStudents(students);
    }
  }, [searchTerm, students]);

  const loadStudents = async () => {
    try {
      setIsLoading(true);
      const { data: studentsData, error } = await supabase
        .from('students')
        .select(`
          *,
          users!inner(
            id,
            name,
            email,
            profile_image
          )
        `);

      if (error) {
        console.error('Error loading students:', error);
        toast({
          title: "Error Loading Students",
          description: "Failed to load student data. Please try again.",
          variant: "destructive",
        });
        return;
      }

      const studentData: Student[] = studentsData?.map(student => ({
        id: student.users.id,
        name: student.users.name,
        email: student.users.email,
        student_id: student.student_id,
        department: student.department,
        course: student.course,
        profile_image: student.users.profile_image,
        created_at: student.created_at
      })) || [];

      setStudents(studentData);
      setFilteredStudents(studentData);
    } catch (error) {
      console.error('Error in loadStudents:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred while loading students.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    try {
      const { error } = await supabase.auth.admin.deleteUser(studentId);
      
      if (error) {
        console.error('Error deleting student:', error);
        toast({
          title: "Error Deleting Student",
          description: "Failed to delete student. Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Student Deleted",
        description: "Student has been successfully removed from the system.",
      });

      // Reload students list
      loadStudents();
    } catch (error) {
      console.error('Error in handleDeleteStudent:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred while deleting the student.",
        variant: "destructive",
      });
    }
  };

  const handleStudentAdded = () => {
    setShowAddForm(false);
    loadStudents();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Student Management</h2>
          <p className="text-gray-600">Manage and monitor student registrations</p>
        </div>
        <Button onClick={() => setShowAddForm(true)} className="gap-2">
          <UserPlus className="h-4 w-4" />
          Add Student
        </Button>
      </div>

      {/* Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by name, email, student ID, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Search Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredStudents.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Registered Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {students.filter(s => {
                const today = new Date().toDateString();
                return new Date(s.created_at).toDateString() === today;
              }).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Students List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStudents.map((student) => (
          <Card key={student.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarImage src={student.profile_image} />
                    <AvatarFallback>
                      {student.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{student.name}</CardTitle>
                    <CardDescription>{student.email}</CardDescription>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleDeleteStudent(student.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {student.student_id && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Student ID:</span>
                  <Badge variant="outline">{student.student_id}</Badge>
                </div>
              )}
              {student.department && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Department:</span>
                  <span className="text-sm font-medium">{student.department}</span>
                </div>
              )}
              {student.course && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Course:</span>
                  <span className="text-sm font-medium">{student.course}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Registered:</span>
                <span className="text-sm font-medium">
                  {new Date(student.created_at).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredStudents.length === 0 && !isLoading && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500">
              {searchTerm ? "No students found matching your search." : "No students registered yet."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Add Student Form Modal */}
      <AddStudentForm
        isOpen={showAddForm}
        onClose={() => setShowAddForm(false)}
        onStudentAdded={handleStudentAdded}
      />
    </div>
  );
};

export default StudentList;
