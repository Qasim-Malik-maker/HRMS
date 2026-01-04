import { usePendingApprovals, useApproveLeave, useRejectLeave } from '../../hooks/use-leaves';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Button from '../ui/button';
import Input from '../ui/input';
import { format } from 'date-fns';
import { useState } from 'react';

export default function PendingApprovals() {
  const { data, isLoading } = usePendingApprovals();
  const approveLeave = useApproveLeave();
  const rejectLeave = useRejectLeave();
  const [rejectComment, setRejectComment] = useState<Record<string, string>>({});
  const [showRejectForm, setShowRejectForm] = useState<Record<string, boolean>>({});

  const handleApprove = async (leaveRequestId: string) => {
    await approveLeave.mutateAsync({ id: leaveRequestId, data: {} });
  };

  const handleReject = async (leaveRequestId: string) => {
    const comment = rejectComment[leaveRequestId];
    if (!comment) {
      alert('Please provide a rejection reason');
      return;
    }
    await rejectLeave.mutateAsync({ id: leaveRequestId, data: { comment } });
    setRejectComment({ ...rejectComment, [leaveRequestId]: '' });
    setShowRejectForm({ ...showRejectForm, [leaveRequestId]: false });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading approvals...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data?.data || data.data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pending Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-500 py-8">No pending approvals</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Approvals ({data.data.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.data.map((approval: any) => {
            const leaveRequest = approval.leaveRequest;
            return (
              <div
                key={approval.id}
                className="p-4 border rounded-lg hover:bg-gray-50"
              >
                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900">
                      {leaveRequest.employee.name}
                    </h3>
                    <span className="text-xs text-gray-500">
                      ({leaveRequest.employee.employeeCode})
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      <span className="font-medium">{leaveRequest.leaveType.name}</span>
                    </p>
                    <p>
                      {format(new Date(leaveRequest.startDate), 'MMM dd, yyyy')} -{' '}
                      {format(new Date(leaveRequest.endDate), 'MMM dd, yyyy')}
                    </p>
                    <p>
                      {leaveRequest.totalDays} day{leaveRequest.totalDays !== 1 ? 's' : ''}
                    </p>
                    <p className="text-gray-500 mt-2">{leaveRequest.reason}</p>
                  </div>
                </div>

                {showRejectForm[leaveRequest.id] ? (
                  <div className="space-y-2">
                    <Input
                      placeholder="Rejection reason..."
                      value={rejectComment[leaveRequest.id] || ''}
                      onChange={(e) =>
                        setRejectComment({
                          ...rejectComment,
                          [leaveRequest.id]: e.target.value,
                        })
                      }
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(leaveRequest.id)}
                        disabled={rejectLeave.isPending}
                      >
                        Confirm Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setShowRejectForm({
                            ...showRejectForm,
                            [leaveRequest.id]: false,
                          })
                        }
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleApprove(leaveRequest.id)}
                      disabled={approveLeave.isPending}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        setShowRejectForm({
                          ...showRejectForm,
                          [leaveRequest.id]: true,
                        })
                      }
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

