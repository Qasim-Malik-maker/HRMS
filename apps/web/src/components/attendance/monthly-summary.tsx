import { useQuery } from '@tanstack/react-query';
import { attendanceApi } from '../../lib/api/attendance';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useState } from 'react';
import { format } from 'date-fns';

export default function MonthlySummary() {
  const [selectedMonth, setSelectedMonth] = useState(
    format(new Date(), 'yyyy-MM')
  );

  const { data: summary, isLoading } = useQuery({
    queryKey: ['attendance', 'summary', selectedMonth],
    queryFn: () => attendanceApi.getMonthSummary(selectedMonth),
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (!summary) {
    return (
      <Card className="p-6">
        <p className="text-gray-500">No summary available for this month</p>
      </Card>
    );
  }

  const stats = [
    {
      label: 'Working Days',
      value: summary.workingDays,
      color: 'text-blue-600',
    },
    {
      label: 'Present Days',
      value: summary.presentDays,
      color: 'text-green-600',
    },
    {
      label: 'Absent Days',
      value: summary.absentDays,
      color: 'text-red-600',
    },
    {
      label: 'Leave Days',
      value: summary.leaveDays,
      color: 'text-purple-600',
    },
    {
      label: 'Late Arrivals',
      value: summary.lateArrivals,
      color: 'text-yellow-600',
    },
    {
      label: 'Total Work Hours',
      value: `${summary.totalWorkHours.toFixed(1)}h`,
      color: 'text-gray-600',
    },
    {
      label: 'Overtime Hours',
      value: `${summary.totalOvertimeHours.toFixed(1)}h`,
      color: 'text-indigo-600',
    },
    {
      label: 'Attendance Rate',
      value: summary.attendanceRate,
      color: 'text-green-600',
    },
  ];

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Monthly Summary</h3>
        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="px-3 py-1 text-sm border border-gray-300 rounded-md"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
