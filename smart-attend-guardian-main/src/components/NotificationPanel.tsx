
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Bell, AlertTriangle, CheckCircle, Clock, User, X, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const NotificationPanel = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "alert",
      title: "Low Attendance Alert",
      message: "15 students below 80% attendance threshold",
      details: "Students: Alice Johnson (75%), Bob Smith (72%), Carol Davis (78%), and 12 others need attention.",
      time: "5 min ago",
      urgent: true,
      read: false
    },
    {
      id: 2,
      type: "success", 
      title: "Backup Completed",
      message: "Daily attendance data backup successful",
      details: "Backed up 1,247 student records, 45 courses, and 156 attendance sessions. File size: 2.4MB",
      time: "1 hour ago",
      urgent: false,
      read: false
    },
    {
      id: 3,
      type: "info",
      title: "System Update",
      message: "Facial recognition model updated to v2.1",
      details: "Improvements include: 15% better accuracy, faster processing, and enhanced low-light performance.",
      time: "2 hours ago", 
      urgent: false,
      read: true
    },
    {
      id: 4,
      type: "warning",
      title: "Camera Maintenance",
      message: "CAM-003 scheduled for maintenance at 3 PM",
      details: "Expected downtime: 30 minutes. Backup camera CAM-007 will be activated automatically.",
      time: "3 hours ago",
      urgent: false,
      read: false
    }
  ]);

  const { toast } = useToast();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "alert": return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case "success": return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "warning": return <Clock className="h-4 w-4 text-yellow-600" />;
      default: return <Bell className="h-4 w-4 text-blue-600" />;
    }
  };

  const getNotificationColor = (type: string, urgent: boolean) => {
    if (urgent) return "bg-red-100 text-red-800";
    switch (type) {
      case "success": return "bg-green-100 text-green-800";
      case "warning": return "bg-yellow-100 text-yellow-800";
      default: return "bg-blue-100 text-blue-800";
    }
  };

  const markAsRead = (id: number) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
    toast({
      title: "Notification marked as read",
      description: "The notification has been marked as read.",
    });
  };

  const dismissNotification = (id: number) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
    toast({
      title: "Notification dismissed",
      description: "The notification has been removed.",
    });
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
    toast({
      title: "All notifications marked as read",
      description: "All notifications have been marked as read.",
    });
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const urgentCount = notifications.filter(n => n.urgent && !n.read).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <Badge className="bg-blue-100 text-blue-800">
                {unreadCount} new
              </Badge>
            )}
          </CardTitle>
          {urgentCount > 0 && (
            <Badge className="bg-red-100 text-red-800">
              {urgentCount} urgent
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {notifications.slice(0, 4).map((notification) => (
            <div key={notification.id} className={`p-3 border rounded-lg transition-colors ${
              notification.read ? 'bg-gray-50 opacity-75' : 'hover:bg-gray-50'
            }`}>
              <div className="flex items-start space-x-3">
                {getNotificationIcon(notification.type)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className={`text-sm font-medium truncate ${
                      notification.read ? 'text-gray-600' : 'text-gray-900'
                    }`}>
                      {notification.title}
                    </h4>
                    <div className="flex items-center space-x-1">
                      <Badge className={getNotificationColor(notification.type, notification.urgent)}>
                        {notification.urgent ? "Urgent" : notification.type}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => dismissNotification(notification.id)}
                        className="h-6 w-6 p-0 hover:bg-red-100"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <p className={`text-xs mb-2 ${
                    notification.read ? 'text-gray-500' : 'text-gray-600'
                  }`}>
                    {notification.message}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{notification.time}</span>
                    <div className="flex space-x-1">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-xs h-6">
                            <Eye className="mr-1 h-3 w-3" />
                            Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle className="flex items-center space-x-2">
                              {getNotificationIcon(notification.type)}
                              <span>{notification.title}</span>
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-medium mb-2">Message</h4>
                              <p className="text-gray-600">{notification.message}</p>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">Details</h4>
                              <p className="text-gray-600">{notification.details}</p>
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t">
                              <span className="text-sm text-gray-500">
                                Received: {notification.time}
                              </span>
                              <Badge className={getNotificationColor(notification.type, notification.urgent)}>
                                {notification.urgent ? "Urgent" : notification.type}
                              </Badge>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      {!notification.read && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-xs h-6"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark as read
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-4 pt-3 border-t space-y-2">
          <div className="flex space-x-2">
            <Button variant="outline" className="flex-1">
              <Bell className="mr-2 h-4 w-4" />
              View All
            </Button>
            <Button variant="outline" onClick={markAllAsRead}>
              Mark All Read
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationPanel;
