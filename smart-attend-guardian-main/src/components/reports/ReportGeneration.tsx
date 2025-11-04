
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Users, FileText, Download, BarChart3, TrendingUp, Clock, Filter, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const ReportGeneration = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState("weekly");
  const [selectedFormat, setSelectedFormat] = useState("pdf");
  const [dateRange, setDateRange] = useState("last7days");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  // Fetch users from database on component mount
  useEffect(() => {
    fetchUsers();
  }, []);
  
  // Function to fetch users from database
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('users')
        .select(`
          *,
          students(student_id, course, department),
          lecturers(employee_id, specialization, department),
          admins(employee_id, access_level)
        `)
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Error fetching users:', error);
        toast({
          title: "Error",
          description: "Failed to load users from database.",
          variant: "destructive"
        });
        return;
      }
      
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users from database.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const reportTypes = [
    {
      id: "daily",
      title: "Daily Attendance Report",
      description: "Today's attendance summary with detailed breakdowns",
      icon: Clock,
      color: "bg-blue-100 text-blue-700",
      estimatedTime: "2-3 minutes"
    },
    {
      id: "weekly",
      title: "Weekly Analytics Report",
      description: "7-day attendance trends and patterns analysis",
      icon: Calendar,
      color: "bg-green-100 text-green-700",
      estimatedTime: "3-5 minutes"
    },
    {
      id: "monthly",
      title: "Monthly Performance Report",
      description: "Comprehensive monthly attendance statistics",
      icon: BarChart3,
      color: "bg-purple-100 text-purple-700",
      estimatedTime: "5-8 minutes"
    },
    {
      id: "student",
      title: "Individual Student Report",
      description: "Detailed attendance history for specific students",
      icon: Users,
      color: "bg-orange-100 text-orange-700",
      estimatedTime: "1-2 minutes"
    }
  ];

  const recentReports = [
    {
      id: 1,
      name: "Weekly Attendance Report - Week 47",
      type: "Weekly",
      generated: "2024-01-15 09:30 AM",
      size: "2.4 MB",
      format: "PDF"
    },
    {
      id: 2,
      name: "Monthly Analytics - December 2024",
      type: "Monthly",
      generated: "2024-01-01 10:15 AM",
      size: "5.1 MB",
      format: "Excel"
    },
    {
      id: 3,
      name: "Student Performance - CS101",
      type: "Course",
      generated: "2024-01-14 02:45 PM",
      size: "1.8 MB",
      format: "PDF"
    }
  ];

  const generateReport = async () => {
    setIsGenerating(true);
    
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setIsGenerating(false);
    
    // Create and download mock report
    const reportContent = generateMockReportContent();
    downloadFile(reportContent, `${selectedReport}-report.${selectedFormat}`);
    
    toast({
      title: "Report Generated Successfully",
      description: "Your report has been generated and downloaded.",
    });
  };

  const generateMockReportContent = () => {
    // Format users for the report
    const formattedUsers = users.map(user => {
      const studentId = user.students?.[0]?.student_id || '';
      const employeeId = user.lecturers?.[0]?.employee_id || user.admins?.[0]?.employee_id || '';
      const id = studentId || employeeId || 'N/A';
      
      // Generate random attendance data for demonstration
      const attendance = Math.floor(75 + Math.random() * 25) + '%';
      const status = Math.random() > 0.2 ? 'Present' : 'Absent';
      
      return {
        name: user.name || 'Unknown',
        id: id,
        role: user.role || 'Unknown',
        attendance: attendance,
        status: status
      };
    });
    
    const reportData = {
      title: `${selectedReport.charAt(0).toUpperCase() + selectedReport.slice(1)} Attendance Report`,
      generatedAt: new Date().toISOString(),
      dateRange,
      format: selectedFormat,
      summary: {
        totalUsers: users.length,
        totalStudents: users.filter(u => u.role === 'student').length,
        totalLecturers: users.filter(u => u.role === 'lecturer').length,
        totalAdmins: users.filter(u => u.role === 'admin').length,
        presentToday: Math.floor(users.length * 0.85),
        absentToday: Math.floor(users.length * 0.15),
        attendanceRate: 85.0
      },
      users: formattedUsers
    };

    if (selectedFormat === 'json') {
      return JSON.stringify(reportData, null, 2);
    } else if (selectedFormat === 'csv') {
      let csv = "Name,ID,Role,Attendance Rate,Status\n";
      reportData.users.forEach(user => {
        csv += `${user.name},${user.id},${user.role},${user.attendance},${user.status}\n`;
      });
      return csv;
    } else {
      // Generate a simple text report for PDF/other formats
      return `
${reportData.title}
Generated: ${new Date().toLocaleDateString()}
Date Range: ${dateRange}

SUMMARY
-------
Total Users: ${reportData.summary.totalUsers}
Total Students: ${reportData.summary.totalStudents}
Total Lecturers: ${reportData.summary.totalLecturers}
Total Admins: ${reportData.summary.totalAdmins}
Present Today: ${reportData.summary.presentToday}
Absent Today: ${reportData.summary.absentToday}
Attendance Rate: ${reportData.summary.attendanceRate}%

USER DETAILS
--------------
${reportData.users.map(u => `${u.name} (${u.id}) - ${u.role}: ${u.attendance} - ${u.status}`).join('\n')}

Generated by Smart Attend Guardian System
      `;
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const downloadReport = (reportName: string) => {
    // Simulate downloading an existing report
    const content = `Mock content for ${reportName}`;
    downloadFile(content, reportName.replace(/\s+/g, '-').toLowerCase() + '.txt');
    
    toast({
      title: "Download Started",
      description: `Downloading ${reportName}...`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Report Generation</h2>
          <p className="text-gray-600">Generate comprehensive attendance reports and analytics</p>
        </div>
        <Badge className="bg-green-100 text-green-700">
          <TrendingUp className="mr-1 h-3 w-3" />
          All Systems Operational
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Types */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Select Report Type</CardTitle>
              <CardDescription>Choose the type of report you want to generate</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reportTypes.map((report) => (
                  <div
                    key={report.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedReport === report.id 
                        ? 'border-blue-500 bg-blue-50 shadow-md' 
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedReport(report.id)}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg ${report.color}`}>
                        <report.icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm mb-1">{report.title}</h3>
                        <p className="text-xs text-gray-600 mb-2">{report.description}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">
                            {report.estimatedTime}
                          </Badge>
                          {selectedReport === report.id && (
                            <Badge className="bg-blue-100 text-blue-700">Selected</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Report Configuration */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-3">Report Configuration</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Date Range:</label>
                    <Select value={dateRange} onValueChange={setDateRange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="last7days">Last 7 days</SelectItem>
                        <SelectItem value="last30days">Last 30 days</SelectItem>
                        <SelectItem value="thismonth">This month</SelectItem>
                        <SelectItem value="lastmonth">Last month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600 mb-2 block">Format:</label>
                    <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pdf">PDF</SelectItem>
                        <SelectItem value="excel">Excel</SelectItem>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="json">JSON</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <div className="mt-6 flex space-x-3">
                <Button
                  onClick={generateReport}
                  disabled={isGenerating}
                  className="flex-1"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Generating Report...
                    </>
                  ) : (
                    <>
                      {selectedFormat === 'excel' ? <FileSpreadsheet className="mr-2 h-4 w-4" /> : <FileText className="mr-2 h-4 w-4" />}
                      Generate & Download
                    </>
                  )}
                </Button>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  Customize
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Reports */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Reports</CardTitle>
              <CardDescription>Previously generated reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentReports.map((report) => (
                  <div key={report.id} className="p-3 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm leading-tight">{report.name}</h4>
                    </div>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <span>{report.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Size:</span>
                        <span>{report.size}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Format:</span>
                        <span>{report.format}</span>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Generated: {report.generated}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-2"
                      onClick={() => downloadReport(report.name)}
                    >
                      <Download className="mr-1 h-3 w-3" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Reports Generated</span>
                  <span className="font-semibold">47</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">This Month</span>
                  <span className="font-semibold">12</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Auto-Generated</span>
                  <span className="font-semibold">35</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Average Size</span>
                  <span className="font-semibold">3.2 MB</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReportGeneration;
