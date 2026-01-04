import { useState } from 'react';
import MainLayout from '../../components/layout/main-layout';
import ProtectedRoute from '../../components/auth/protected-route';
import LeaveBalance from '../../components/leaves/leave-balance';
import LeaveList from '../../components/leaves/leave-list';
import LeaveForm from '../../components/leaves/leave-form';
import PendingApprovals from '../../components/leaves/pending-approvals';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import Button from '../../components/ui/button';
import { useAuthStore } from '../../store/auth-store';

export default function LeavesPage() {
  const [showForm, setShowForm] = useState(false);
  const { user } = useAuthStore();
  const isManager = ['MANAGER', 'HR', 'ADMIN'].includes(user?.role || '');

  return (
    <ProtectedRoute>
      <MainLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Leaves</h1>
              <p className="mt-2 text-gray-600">Manage your leave requests and approvals</p>
            </div>
            {!showForm && (
              <Button onClick={() => setShowForm(true)}>Apply for Leave</Button>
            )}
          </div>

          {/* Leave Form */}
          {showForm && (
            <Card>
              <CardHeader>
                <CardTitle>Apply for Leave</CardTitle>
              </CardHeader>
              <CardContent>
                <LeaveForm onSuccess={() => setShowForm(false)} />
              </CardContent>
            </Card>
          )}

          {/* Main Content Grid */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Leave Balance */}
            <div className="lg:col-span-1">
              <LeaveBalance />
            </div>

            {/* Leave List */}
            <div className="lg:col-span-2">
              <LeaveList />
            </div>
          </div>

          {/* Pending Approvals (for managers) */}
          {isManager && (
            <PendingApprovals />
          )}
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}

