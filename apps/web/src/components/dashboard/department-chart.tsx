import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { DepartmentStats } from '../../lib/api/dashboard';

interface DepartmentChartProps {
  data: DepartmentStats[];
}

export default function DepartmentChart({ data }: DepartmentChartProps) {
  const chartData = useMemo(() => {
    return data.slice(0, 10).map((dept) => ({
      name: dept.name.length > 15 ? dept.name.substring(0, 15) + '...' : dept.name,
      'Total Employees': dept.employeeCount,
      'Present Today': dept.presentCount,
      'Attendance Rate': dept.attendanceRate,
    }));
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Department Statistics</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="Total Employees" fill="#3b82f6" />
            <Bar dataKey="Present Today" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

