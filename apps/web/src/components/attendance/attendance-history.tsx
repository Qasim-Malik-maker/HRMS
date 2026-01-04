import { useQuery } from '@tanstack/react-query';
import { attendanceApi, AttendanceQueryParams } from '../../lib/api/attendance';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useState } from 'react';
import { format } from 'date-fns';

export default function AttendanceHistory() {
  const [dateRange, setDateRange] = useState({
    startDate: format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['attendance', 'history', dateRange],
    queryFn: () =>
      attendanceApi.getHistory({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }),
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'present':
        return 'bg-green-100 text-green-800';
      case 'absent':
        return 'bg-red-100 text-red-800';
      case 'half-day':
        return 'bg-yellow-100 text-yellow-800';
      case 'leave':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </Card>
    );
  }

  const records = data?.data || [];

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Attendance History</h3>
        <div className="flex gap-2">
          <input
            type="date"
            value={dateRange.startDate}
            onChange={(e) =>
              setDateRange({ ...dateRange, startDate: e.target.value })
            }
            className="px-3 py-1 text-sm border border-gray-300 rounded-md"
          />
          <input
            type="date"
            value={dateRange.endDate}
            onChange={(e) =>
              setDateRange({ ...dateRange, endDate: e.target.value })
            }
            className="px-3 py-1 text-sm border border-gray-300 rounded-md"
          />
        </div>
      </div>

      {records.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No attendance records found</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                  Clock In
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">
                  Clock Out
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Hours</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-900">
                    {format(new Date(record.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {record.clockIn
                      ? format(new Date(record.clockIn), 'hh:mm a')
                      : '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {record.clockOut
                      ? format(new Date(record.clockOut), 'hh:mm a')
                      : '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {record.workHours.toFixed(1)}h
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                        record.status
                      )}`}
                    >
                      {record.status}
                    </span>
                    {record.isLate && (
                      <span className="ml-2 text-xs text-yellow-600">⚠️ Late</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
