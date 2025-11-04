
import { useState, useEffect } from "react";
import { TabsContent } from "@/components/ui/tabs";
import AttendanceChart from "@/components/AttendanceChart";
import FacialRecognitionStatus from "@/components/FacialRecognitionStatus";
import NotificationPanel from "@/components/NotificationPanel";
import AttendanceMonitor from "@/components/attendance/AttendanceMonitor";
import UserManagement from "@/components/admin/UserManagement";
import CameraCalibration from "@/components/camera/CameraCalibration";
import ReportGeneration from "@/components/reports/ReportGeneration";
import StudentList from "@/components/StudentList";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MetricsCards from "@/components/dashboard/MetricsCards";
import RecentActivity from "@/components/dashboard/RecentActivity";
import QuickActions from "@/components/dashboard/QuickActions";
import DashboardTabs from "@/components/dashboard/DashboardTabs";

const Index = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [attendanceStats, setAttendanceStats] = useState({
    totalStudents: 25,
    presentToday: 22,
    absentToday: 3,
    attendanceRate: 88,
    recognitionAccuracy: 95.0
  });

  // Mock recent activities for demo - now includes required 'course' property
  const recentActivities = [
    {
      id: 1,
      student: "John Doe",
      action: "Check-in",
      time: "09:15 AM",
      course: "Computer Science 101"
    },
    {
      id: 2,
      student: "Jane Smith",
      action: "Check-in",
      time: "09:12 AM",
      course: "Mathematics 201"
    },
    {
      id: 3,
      student: "Mike Johnson",
      action: "Check-in",
      time: "09:08 AM",
      course: "Physics 301"
    }
  ];

  const handleQuickAction = (action: string) => {
    switch (action) {
      case "calibration":
        setActiveTab("calibration");
        break;
      case "reports":
        setActiveTab("reports");
        break;
      case "users":
        setActiveTab("management");
        break;
      default:
        console.log(`Quick action: ${action}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <DashboardHeader />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <DashboardTabs activeTab={activeTab} onTabChange={setActiveTab}>
          <TabsContent value="dashboard" className="space-y-4 sm:space-y-6">
            {/* Key Metrics */}
            <MetricsCards attendanceStats={attendanceStats} />

            {/* Charts and Activity */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
              <AttendanceChart />
              <RecentActivity activities={recentActivities} />
            </div>

            {/* Additional Components */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              <FacialRecognitionStatus />
              <NotificationPanel />
              <QuickActions onQuickAction={handleQuickAction} />
            </div>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-4 sm:space-y-6">
            <AttendanceMonitor />
          </TabsContent>

          <TabsContent value="students" className="space-y-4 sm:space-y-6">
            <StudentList />
          </TabsContent>

          <TabsContent value="management" className="space-y-4 sm:space-y-6">
            <UserManagement />
          </TabsContent>

          <TabsContent value="calibration" className="space-y-4 sm:space-y-6">
            <CameraCalibration />
          </TabsContent>

          <TabsContent value="reports" className="space-y-4 sm:space-y-6">
            <ReportGeneration />
          </TabsContent>
        </DashboardTabs>
      </main>
    </div>
  );
};

export default Index;
