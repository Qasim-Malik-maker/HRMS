import { useState } from 'react';
import { useLeaves } from '../../hooks/use-leaves';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Button from '../ui/button';
import { format } from 'date-fns';
import { LeaveRequest } from '../../types';

export default function LeaveList() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useLeaves({
    status: statusFilter || undefined,
    page,
    limit: 20,
  });

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      CANCELLED: 'bg-gray-100 text-gray-800',
    };
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          colors[status] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {status}
      </span>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading leaves...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>My Leave Requests</CardTitle>
          <div className="flex gap-2">
            <select
              className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data?.data.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No leave requests found</p>
          ) : (
            data?.data.map((leave: LeaveRequest) => (
              <div
                key={leave.id}
                className="p-4 border rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {leave.leaveType.name}
                      </h3>
                      {getStatusBadge(leave.status)}
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>
                        {format(new Date(leave.startDate), 'MMM dd, yyyy')} -{' '}
                        {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                      </p>
                      <p>
                        {leave.totalDays} day{leave.totalDays !== 1 ? 's' : ''}
                        {leave.isHalfDay && ' (Half Day)'}
                      </p>
                      <p className="text-gray-500">{leave.reason}</p>
                    </div>
                    {leave.approvals.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs font-medium text-gray-700 mb-1">Approvals:</p>
                        <div className="space-y-1">
                          {leave.approvals.map((approval) => (
                            <div
                              key={approval.id}
                              className="text-xs text-gray-600"
                            >
                              Level {approval.level}:{' '}
                              <span
                                className={
                                  approval.status === 'APPROVED'
                                    ? 'text-green-600'
                                    : approval.status === 'REJECTED'
                                    ? 'text-red-600'
                                    : 'text-yellow-600'
                                }
                              >
                                {approval.status}
                              </span>
                              {approval.comment && ` - ${approval.comment}`}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {data && data.meta && data.meta.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Page {data.meta.page} of {data.meta.totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(data.meta!.totalPages, p + 1))}
                disabled={page === data.meta.totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

