
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, CheckCircle, AlertTriangle, Clock } from "lucide-react";

const FacialRecognitionStatus = () => {
  const cameraStatus = [
    { id: "CAM-001", location: "Main Entrance", status: "Active", accuracy: 99.2, lastUpdate: "2 min ago" },
    { id: "CAM-002", location: "Library Entrance", status: "Active", accuracy: 98.8, lastUpdate: "1 min ago" },
    { id: "CAM-003", location: "Cafeteria", status: "Maintenance", accuracy: 0, lastUpdate: "1 hr ago" },
    { id: "CAM-004", location: "Lecture Hall A", status: "Active", accuracy: 99.5, lastUpdate: "30 sec ago" }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Active": return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "Maintenance": return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active": return "bg-green-100 text-green-800";
      case "Maintenance": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Camera className="h-5 w-5" />
          <span>Facial Recognition Status</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {cameraStatus.map((camera) => (
            <div key={camera.id} className="p-3 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(camera.status)}
                  <span className="font-medium text-sm">{camera.location}</span>
                </div>
                <Badge className={getStatusColor(camera.status)}>
                  {camera.status}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>ID: {camera.id}</span>
                  <span>Updated {camera.lastUpdate}</span>
                </div>
                
                {camera.status === "Active" && (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>Accuracy</span>
                      <span>{camera.accuracy}%</span>
                    </div>
                    <Progress value={camera.accuracy} className="h-2" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default FacialRecognitionStatus;
