import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, User, Camera, CheckCircle, AlertTriangle, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface LiveEvent {
  id: string | number;
  timestamp: Date;
  student: string;
  studentId: string;
  course?: string;
  location?: string;
  status: "success" | "failed";
  confidence: number;
  avatar?: string;
}

const LiveAttendanceMonitor = () => {
  const [liveEvents, setLiveEvents] = useState<LiveEvent[]>([]);
  const [isLive, setIsLive] = useState(false);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('attendance_events')
        .select('id, created_at, student_name, student_id, course, location, status, confidence, avatar_url')
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) {
        console.warn('Live events fetch error:', error.message);
        return;
      }
      const mapped: LiveEvent[] = (data || []).map((e: any) => ({
        id: e.id ?? Date.now(),
        timestamp: e.created_at ? new Date(e.created_at) : new Date(),
        student: e.student_name ?? 'Unknown',
        studentId: e.student_id ?? 'N/A',
        course: e.course ?? '—',
        location: e.location ?? '—',
        status: (e.status === 'present' || e.status === 'success') ? 'success' : 'failed',
        confidence: typeof e.confidence === 'number' ? e.confidence : 0,
        avatar: e.avatar_url ?? '/placeholder.svg'
      }));
      setLiveEvents(mapped);
    } catch (e) {
      console.warn('Unexpected error fetching live events:', e);
    }
  };

  useEffect(() => {
    if (!isLive) return;
    fetchEvents();
    const interval = setInterval(fetchEvents, 5000);
    return () => clearInterval(interval);
  }, [isLive]);

  const getStatusIcon = (status: string) => {
    return status === "success" 
      ? <CheckCircle className="h-4 w-4 text-green-600" />
      : <AlertTriangle className="h-4 w-4 text-red-600" />;
  };

  const getStatusColor = (status: string) => {
    return status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const formatTime = (date: Date) => {
    try { return date.toLocaleTimeString(); } catch { return '—'; }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Camera className="h-5 w-5" />
                <span>Live Attendance Monitor</span>
              </CardTitle>
              <CardDescription>Real-time facial recognition events</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={isLive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                {isLive ? "🔴 LIVE" : "⏸️ PAUSED"}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsLive(!isLive)}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {isLive ? "Pause" : "Resume"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {liveEvents.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {isLive ? 'No events yet. Waiting for database updates…' : 'Turn on LIVE to fetch events from the database.'}
              </div>
            ) : (
              liveEvents.map((event) => (
                <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={event.avatar} />
                      <AvatarFallback>
                        {event.status === "success" 
                          ? event.student.split(' ').map(n => n[0]).join('')
                          : "?"
                        }
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(event.status)}
                        <h3 className="font-semibold">{event.student}</h3>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <User className="mr-1 h-3 w-3" />
                          {event.studentId}
                        </span>
                        <span>{event.course}</span>
                        <span className="flex items-center">
                          <Camera className="mr-1 h-3 w-3" />
                          {event.location}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <Badge className={getStatusColor(event.status)}>
                        {event.status === "success" ? "Recognized" : "Failed"}
                      </Badge>
                      <p className="text-sm text-gray-500 mt-1">
                        Confidence: {event.confidence.toFixed(1)}%
                      </p>
                      <p className="text-xs text-gray-400 flex items-center">
                        <Clock className="mr-1 h-3 w-3" />
                        {formatTime(event.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Camera Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {["Main Entrance", "Library Entrance", "Lecture Hall A"].map((location, index) => (
          <Card key={location}>
            <CardHeader>
              <CardTitle className="text-sm">{location}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center mb-4">
                <div className="text-center">
                  <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Camera Feed</p>
                  <p className="text-xs text-gray-400">CAM-{String(index + 1).padStart(3, '0')}</p>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <Badge className="bg-green-100 text-green-800">Active</Badge>
                <span className="text-sm text-gray-500">—</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default LiveAttendanceMonitor;
