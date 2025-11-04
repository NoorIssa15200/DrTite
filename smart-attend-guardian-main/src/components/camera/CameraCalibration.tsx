
import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, CheckCircle, AlertTriangle, Settings, RefreshCw, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CameraCalibration = () => {
  const [cameras, setCameras] = useState([
    { id: "CAM-001", name: "Main Entrance", status: "active", calibrated: true, accuracy: 99.2 },
    { id: "CAM-002", name: "Library Entrance", status: "active", calibrated: false, accuracy: 85.1 },
    { id: "CAM-003", name: "Cafeteria", status: "maintenance", calibrated: false, accuracy: 0 },
    { id: "CAM-004", name: "Lecture Hall A", status: "active", calibrated: true, accuracy: 98.8 }
  ]);
  
  const [selectedCamera, setSelectedCamera] = useState(cameras[0]);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const { toast } = useToast();

  const simulateCalibration = async (cameraId: string) => {
    setIsCalibrating(true);
    setCalibrationProgress(0);

    // Simulate calibration process
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setCalibrationProgress(i);
    }

    // Update camera status
    setCameras(prev => prev.map(cam => 
      cam.id === cameraId 
        ? { ...cam, calibrated: true, accuracy: 99.0 + Math.random() * 0.9 }
        : cam
    ));

    setIsCalibrating(false);
    setCalibrationProgress(0);

    toast({
      title: "Calibration Complete",
      description: `Camera ${cameraId} has been successfully calibrated.`,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "maintenance": return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default: return <AlertTriangle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "maintenance": return "bg-yellow-100 text-yellow-800";
      default: return "bg-red-100 text-red-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Camera Calibration</h2>
          <p className="text-gray-600">Configure and calibrate facial recognition cameras</p>
        </div>
        <Button onClick={() => window.location.reload()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh All
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Camera List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Camera className="mr-2 h-5 w-5" />
                Available Cameras
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {cameras.map((camera) => (
                <div
                  key={camera.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedCamera.id === camera.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedCamera(camera)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(camera.status)}
                      <span className="font-medium text-sm">{camera.name}</span>
                    </div>
                    <Badge className={getStatusColor(camera.status)}>
                      {camera.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500">
                    ID: {camera.id} | 
                    {camera.calibrated ? " Calibrated" : " Needs Calibration"}
                  </div>
                  {camera.status === "active" && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span>Accuracy</span>
                        <span>{camera.accuracy.toFixed(1)}%</span>
                      </div>
                      <Progress value={camera.accuracy} className="h-1" />
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Camera Details & Calibration */}
        <div className="lg:col-span-2 space-y-6">
          {/* Camera Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Camera Preview - {selectedCamera.name}</span>
                <Badge className={getStatusColor(selectedCamera.status)}>
                  {selectedCamera.status}
                </Badge>
              </CardTitle>
              <CardDescription>
                Live feed from {selectedCamera.id}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center mb-4">
                <div className="text-center">
                  <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-600">Live Camera Feed</p>
                  <p className="text-sm text-gray-500">{selectedCamera.name} - {selectedCamera.id}</p>
                  {selectedCamera.status === "active" && (
                    <div className="mt-2 flex items-center justify-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-green-600">Recording</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Camera Settings */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Resolution:</span>
                  <span className="ml-2 font-medium">1920x1080</span>
                </div>
                <div>
                  <span className="text-gray-500">FPS:</span>
                  <span className="ml-2 font-medium">30</span>
                </div>
                <div>
                  <span className="text-gray-500">Focus:</span>
                  <span className="ml-2 font-medium">Auto</span>
                </div>
                <div>
                  <span className="text-gray-500">Exposure:</span>
                  <span className="ml-2 font-medium">Auto</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Calibration Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="mr-2 h-5 w-5" />
                Calibration Controls
              </CardTitle>
              <CardDescription>
                Fine-tune facial recognition accuracy and detection settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isCalibrating && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Calibrating {selectedCamera.name}...</span>
                    <span>{calibrationProgress}%</span>
                  </div>
                  <Progress value={calibrationProgress} />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Detection Threshold</label>
                  <div className="mt-1">
                    <Progress value={75} className="h-2" />
                    <span className="text-xs text-gray-500">75%</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Confidence Level</label>
                  <div className="mt-1">
                    <Progress value={90} className="h-2" />
                    <span className="text-xs text-gray-500">90%</span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <Button
                  onClick={() => simulateCalibration(selectedCamera.id)}
                  disabled={isCalibrating || selectedCamera.status !== "active"}
                  className="flex-1"
                >
                  {isCalibrating ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Calibrating...
                    </>
                  ) : (
                    <>
                      <Target className="mr-2 h-4 w-4" />
                      Start Calibration
                    </>
                  )}
                </Button>
                <Button variant="outline">
                  <Settings className="mr-2 h-4 w-4" />
                  Advanced Settings
                </Button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Calibration Status</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Face Detection:</span>
                    <span className={selectedCamera.calibrated ? "text-green-600" : "text-yellow-600"}>
                      {selectedCamera.calibrated ? "Optimized" : "Needs Calibration"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Anti-Spoofing:</span>
                    <span className="text-green-600">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Recognition Accuracy:</span>
                    <span className="font-medium">{selectedCamera.accuracy.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CameraCalibration;
