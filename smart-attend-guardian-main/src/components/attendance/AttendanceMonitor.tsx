
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Camera, Users, Clock, CheckCircle, AlertTriangle } from "lucide-react";

interface AttendanceRecord {
  id: string;
  studentName: string;
  studentId: string;
  timestamp: Date;
  status: 'present' | 'absent' | 'late' | 'excused';
  confidence: number;
  camera: string;
}

const AttendanceMonitor: React.FC = () => {
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [currentClass, setCurrentClass] = useState('CS 101 - Introduction to Programming');

  useEffect(() => {
    if (isMonitoring) {
      // Simulate real-time attendance detection
      const interval = setInterval(() => {
        const newRecord: AttendanceRecord = {
          id: Date.now().toString(),
          studentName: `Student ${Math.floor(Math.random() * 100)}`,
          studentId: `STU${Math.floor(Math.random() * 10000)}`,
          timestamp: new Date(),
          status: Math.random() > 0.1 ? 'present' : 'late',
          confidence: 0.92 + Math.random() * 0.07,
          camera: `Camera ${Math.floor(Math.random() * 4) + 1}`
        };
        
        setAttendanceRecords(prev => [newRecord, ...prev.slice(0, 9)]);
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [isMonitoring]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-800';
      case 'late': return 'bg-yellow-100 text-yellow-800';
      case 'absent': return 'bg-red-100 text-red-800';
      case 'excused': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'late': return <Clock className="h-4 w-4 text-yellow-600" />;
      default: return <AlertTriangle className="h-4 w-4 text-red-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Camera className="h-5 w-5" />
              <span>Live Attendance Monitoring</span>
            </div>
            <Button
              onClick={() => setIsMonitoring(!isMonitoring)}
              variant={isMonitoring ? "destructive" : "default"}
            >
              {isMonitoring ? "Stop Monitoring" : "Start Monitoring"}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Current Class</span>
              </div>
              <p className="text-blue-800 font-semibold mt-1">{currentClass}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium">Students Present</span>
              </div>
              <p className="text-green-800 font-semibold mt-1">{attendanceRecords.length}</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Camera className="h-5 w-5 text-purple-600" />
                <span className="font-medium">Active Cameras</span>
              </div>
              <p className="text-purple-800 font-semibold mt-1">4 Online</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Attendance Feed */}
      <Card>
        <CardHeader>
          <CardTitle>Real-time Attendance Detection</CardTitle>
        </CardHeader>
        <CardContent>
          {attendanceRecords.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {isMonitoring ? "Waiting for student detection..." : "Start monitoring to see live attendance"}
            </div>
          ) : (
            <div className="space-y-3">
              {attendanceRecords.map((record) => (
                <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(record.status)}
                    <div>
                      <p className="font-medium">{record.studentName}</p>
                      <p className="text-sm text-gray-500">ID: {record.studentId}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(record.status)}>
                      {record.status}
                    </Badge>
                    <div className="text-right text-sm">
                      <p className="text-gray-600">{record.camera}</p>
                      <p className="text-gray-500">{record.timestamp.toLocaleTimeString()}</p>
                    </div>
                    <div className="w-16">
                      <p className="text-xs text-gray-500 mb-1">Confidence</p>
                      <Progress value={record.confidence * 100} className="h-2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AttendanceMonitor;
