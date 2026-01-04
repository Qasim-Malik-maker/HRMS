import ClockInOut from '../../components/attendance/clock-in-out';
import AttendanceHistory from '../../components/attendance/attendance-history';
import MonthlySummary from '../../components/attendance/monthly-summary';

export default function AttendancePage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your daily attendance and view your attendance history
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ClockInOut />
        </div>
        <div className="lg:col-span-2">
          <MonthlySummary />
        </div>
      </div>

      <AttendanceHistory />
    </div>
  );
}
