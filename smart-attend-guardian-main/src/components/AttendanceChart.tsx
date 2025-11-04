import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const AttendanceChart = () => {
  const [data, setData] = useState<Array<{ label: string; count: number }>>([
    { label: 'Students', count: 0 },
    { label: 'Lecturers', count: 0 },
    { label: 'Admins', count: 0 }
  ]);

  const loadCounts = async () => {
    try {
      const [studentsRes, lecturersRes, adminsRes] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'lecturer'),
        supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'admin')
      ]);
      setData([
        { label: 'Students', count: studentsRes.count ?? 0 },
        { label: 'Lecturers', count: lecturersRes.count ?? 0 },
        { label: 'Admins', count: adminsRes.count ?? 0 }
      ]);
    } catch (e) {
      console.warn('Failed to load user counts for chart:', e);
    }
  };

  useEffect(() => { loadCounts(); }, []);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base sm:text-lg">User Role Distribution</CardTitle>
        <CardDescription className="text-sm">Live counts of users by role</CardDescription>
      </CardHeader>
      <CardContent className="p-2 sm:p-6">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="label" fontSize={12} tickMargin={5} />
            <YAxis fontSize={12} tickMargin={5} />
            <Tooltip formatter={(value) => [value as number, 'Users']} labelFormatter={(label) => label} />
            <Bar dataKey="count" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default AttendanceChart;
