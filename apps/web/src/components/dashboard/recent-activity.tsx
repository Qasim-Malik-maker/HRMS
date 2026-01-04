import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { RecentActivity as RecentActivityType } from '../../lib/api/dashboard';
import { formatDistanceToNow } from 'date-fns';

interface RecentActivityProps {
  activities: RecentActivityType[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'EMPLOYEE_CREATED':
        return '👤';
      case 'LEAVE_APPLIED':
        return '📅';
      case 'ATTENDANCE_CLOCK_IN':
        return '⏰';
      case 'PAYROLL_PROCESSED':
        return '💰';
      case 'LEAVE_APPROVED':
        return '✅';
      case 'LEAVE_REJECTED':
        return '❌';
      default:
        return '📝';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'LEAVE_APPROVED':
      case 'PAYROLL_PROCESSED':
        return 'text-green-600';
      case 'LEAVE_REJECTED':
        return 'text-red-600';
      default:
        return 'text-blue-600';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              No recent activity
            </p>
          ) : (
            activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start gap-3 pb-4 border-b last:border-0 last:pb-0"
              >
                <div className="flex-shrink-0 mt-1">
                  <span className="text-xl">{getActivityIcon(activity.type)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">{activity.description}</p>
                  {activity.user && (
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.user.name} ({activity.user.employeeCode})
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {formatDistanceToNow(new Date(activity.timestamp), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

