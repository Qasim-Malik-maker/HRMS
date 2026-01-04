import { useLeaveBalance } from '../../hooks/use-leaves';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export default function LeaveBalance() {
  const { data, isLoading } = useLeaveBalance();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading balance...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data?.data || data.data.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-gray-500">No leave balance available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leave Balance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.data.map((balance) => (
            <div
              key={balance.leaveType.id}
              className="p-4 border rounded-lg hover:bg-gray-50"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{balance.leaveType.name}</h3>
                  <p className="text-sm text-gray-600">
                    Max: {balance.leaveType.maxDays} days
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">
                    {balance.availableDays}
                  </div>
                  <div className="text-xs text-gray-500">Available</div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-medium">{balance.totalDays} days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Used:</span>
                  <span className="font-medium text-red-600">{balance.usedDays} days</span>
                </div>
                {balance.carryForward > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Carry Forward:</span>
                    <span className="font-medium text-green-600">
                      {balance.carryForward} days
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

