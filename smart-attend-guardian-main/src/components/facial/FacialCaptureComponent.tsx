
import React, { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, CheckCircle, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FacialCaptureComponentProps {
  onCapture: (template: string) => void;
  onCancel: () => void;
}

const FacialCaptureComponent: React.FC<FacialCaptureComponentProps> = ({ 
  onCapture, 
  onCancel 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [captureQuality, setCaptureQuality] = useState<'poor' | 'good' | 'excellent'>('poor');
  const { toast } = useToast();

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
        
        // Start face detection simulation
        setTimeout(() => {
          setFaceDetected(true);
          setCaptureQuality('good');
        }, 2000);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: "Camera Access Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsStreaming(false);
  };

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas.getContext('2d');

    if (context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);
      
      // Simulate facial template generation
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      const facialTemplate = btoa(imageData); // Base64 encode as template
      
      stopCamera();
      onCapture(facialTemplate);
    }
  };

  const getQualityColor = () => {
    switch (captureQuality) {
      case 'poor': return 'text-red-600';
      case 'good': return 'text-yellow-600';
      case 'excellent': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getQualityIcon = () => {
    if (faceDetected && captureQuality === 'good') {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
    return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Camera className="h-5 w-5" />
          <span>Facial Recognition Setup</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative bg-gray-900 rounded-lg overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-64 object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Face detection overlay */}
          {faceDetected && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="border-2 border-green-400 rounded-lg w-48 h-48 animate-pulse" />
            </div>
          )}
        </div>

        {/* Status indicators */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-2">
            {getQualityIcon()}
            <span className="text-sm font-medium">
              {faceDetected ? 'Face Detected' : 'Position your face in the frame'}
            </span>
          </div>
          <span className={`text-sm font-medium ${getQualityColor()}`}>
            Quality: {captureQuality.charAt(0).toUpperCase() + captureQuality.slice(1)}
          </span>
        </div>

        {/* Instructions */}
        <div className="text-sm text-gray-600 space-y-1">
          <p>• Look directly at the camera</p>
          <p>• Ensure good lighting</p>
          <p>• Remove glasses if possible</p>
          <p>• Keep your face centered in the frame</p>
        </div>

        {/* Action buttons */}
        <div className="flex space-x-2">
          <Button
            onClick={captureImage}
            disabled={!faceDetected || captureQuality === 'poor'}
            className="flex-1"
          >
            <Camera className="mr-2 h-4 w-4" />
            Capture Face
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1"
          >
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default FacialCaptureComponent;
