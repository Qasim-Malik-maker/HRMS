import { useDashboardStats, useAttendanceTrend, useDepartmentStats, useRecentActivity } from '../../hooks/use-dashboard';
import MetricsCard from '../../components/dashboard/metrics-card';
import AttendanceChart from '../../components/dashboard/attendance-chart';
import DepartmentChart from '../../components/dashboard/department-chart';
import QuickActions from '../../components/dashboard/quick-actions';
import RecentActivity from '../../components/dashboard/recent-activity';

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: attendanceTrend, isLoading: trendLoading } = useAttendanceTrend(30);
  const { data: departmentStats, isLoading: deptLoading } = useDepartmentStats();
  const { data: recentActivity, isLoading: activityLoading } = useRecentActivity(10);

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome to your HRMS dashboard</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricsCard
          title="Total Employees"
          value={stats?.totalEmployees || 0}
          description="Active employees"
          icon="👥"
          trend={
            stats
              ? {
                  value: 5.2,
                  isPositive: true,
                }
              : undefined
          }
        />
        <MetricsCard
          title="Present Today"
          value={stats?.presentToday || 0}
          description={`${stats?.absentToday || 0} absent`}
          icon="✅"
        />
        <MetricsCard
          title="Pending Leaves"
          value={stats?.pendingLeaves || 0}
          description="Awaiting approval"
          icon="📅"
        />
        <MetricsCard
          title="Departments"
          value={stats?.totalDepartments || 0}
          description={`${stats?.attendanceRate || 0}% attendance rate`}
          icon="🏢"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {!trendLoading && attendanceTrend && (
          <AttendanceChart data={attendanceTrend} />
        )}
        {!deptLoading && departmentStats && (
          <DepartmentChart data={departmentStats} />
        )}
      </div>

      {/* Quick Actions and Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <QuickActions />
        </div>
        <div>
          {!activityLoading && recentActivity && (
            <RecentActivity activities={recentActivity} />
          )}
        </div>
      </div>
    </div>
  );
}
