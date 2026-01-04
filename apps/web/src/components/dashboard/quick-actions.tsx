import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Button from '../ui/button';
import { useAuthStore } from '../../store/auth-store';

const actions = [
  {
    id: 'add-employee',
    title: 'Add Employee',
    description: 'Create new employee record',
    icon: '👤',
    route: '/employees/new',
    roles: ['HR', 'ADMIN'],
  },
  {
    id: 'process-payroll',
    title: 'Process Payroll',
    description: 'Run monthly payroll',
    icon: '💰',
    route: '/payroll/process',
    roles: ['HR', 'ADMIN'],
  },
  {
    id: 'view-reports',
    title: 'View Reports',
    description: 'Generate reports',
    icon: '📊',
    route: '/reports',
    roles: ['HR', 'ADMIN', 'MANAGER'],
  },
  {
    id: 'clock-in',
    title: 'Clock In',
    description: 'Mark attendance',
    icon: '⏰',
    route: '/attendance/clock-in',
    roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'],
  },
  {
    id: 'apply-leave',
    title: 'Apply Leave',
    description: 'Submit leave request',
    icon: '📅',
    route: '/leaves/new',
    roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'],
  },
  {
    id: 'settings',
    title: 'Settings',
    description: 'Configure system',
    icon: '⚙️',
    route: '/settings',
    roles: ['ADMIN'],
  },
];

export default function QuickActions() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const availableActions = actions.filter(
    (action) => !action.roles || action.roles.includes(user?.role || '')
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {availableActions.map((action) => (
            <button
              key={action.id}
              onClick={() => navigate(action.route)}
              className="group rounded-lg border p-4 text-left transition-all hover:border-blue-500 hover:bg-blue-50"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{action.icon}</span>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900 group-hover:text-blue-700">
                    {action.title}
                  </div>
                  <div className="mt-1 text-sm text-gray-600">
                    {action.description}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

