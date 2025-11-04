
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DashboardTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  children: React.ReactNode;
}

const DashboardTabs = ({ activeTab, onTabChange, children }: DashboardTabsProps) => {
  const { user } = useAuth();

  const getTabsForRole = () => {
    const baseTabs = [
      { value: "dashboard", label: "Dashboard", roles: ["student", "lecturer", "admin"] }
    ];

    if (user?.role === "lecturer" || user?.role === "admin") {
      baseTabs.push(
        { value: "attendance", label: "Live Monitor", roles: ["lecturer", "admin"] },
        { value: "students", label: "Students", roles: ["lecturer", "admin"] },
        { value: "reports", label: "Reports", roles: ["lecturer", "admin"] },
        { value: "calibration", label: "Camera Setup", roles: ["lecturer", "admin"] }
      );
    }

    if (user?.role === "admin") {
      baseTabs.push(
        { value: "management", label: "User Management", roles: ["admin"] }
      );
    }

    return baseTabs.filter(tab => tab.roles.includes(user?.role || ""));
  };

  const tabs = getTabsForRole();

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
      <div className="border-b">
        <ScrollArea className="w-full">
          <TabsList className="h-auto w-full justify-start rounded-none bg-transparent p-0">
            <div className="flex space-x-0 min-w-max">
              {tabs.map(tab => (
                <TabsTrigger 
                  key={tab.value} 
                  value={tab.value}
                  className="rounded-none border-b-2 border-transparent px-4 py-3 text-sm font-medium transition-all hover:text-primary data-[state=active]:border-primary data-[state=active]:text-primary"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </div>
          </TabsList>
        </ScrollArea>
      </div>
      <div className="mt-6">
        {children}
      </div>
    </Tabs>
  );
};

export default DashboardTabs;
