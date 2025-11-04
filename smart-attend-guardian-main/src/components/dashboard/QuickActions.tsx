
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, FileText, Target } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface QuickActionsProps {
  onQuickAction: (action: string) => void;
}

const QuickActions = ({ onQuickAction }: QuickActionsProps) => {
  const { user } = useAuth();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {user?.role === "admin" && (
          <Button 
            className="w-full justify-start" 
            variant="outline"
            onClick={() => onQuickAction("users")}
          >
            <Users className="mr-2 h-4 w-4 flex-shrink-0" />
            <span className="truncate">User Management</span>
          </Button>
        )}
        <Button 
          className="w-full justify-start" 
          variant="outline"
          onClick={() => onQuickAction("reports")}
        >
          <FileText className="mr-2 h-4 w-4 flex-shrink-0" />
          <span className="truncate">Generate Reports</span>
        </Button>
        {(user?.role === "admin" || user?.role === "lecturer") && (
          <Button 
            className="w-full justify-start" 
            variant="outline"
            onClick={() => onQuickAction("calibration")}
          >
            <Target className="mr-2 h-4 w-4 flex-shrink-0" />
            <span className="truncate">Camera Calibration</span>
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default QuickActions;
