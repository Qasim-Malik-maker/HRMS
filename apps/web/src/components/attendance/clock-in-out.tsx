import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceApi, ClockInDto, ClockOutDto } from '../../lib/api/attendance';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Button from '../ui/button';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function ClockInOut() {
  const queryClient = useQueryClient();
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  const { data: todayAttendance, isLoading } = useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: () => attendanceApi.getToday(),
  });

  const clockInMutation = useMutation({
    mutationFn: (data: ClockInDto) => attendanceApi.clockIn(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Clocked in successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to clock in');
    },
  });

  const clockOutMutation = useMutation({
    mutationFn: (data: ClockOutDto) => attendanceApi.clockOut(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Clocked out successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to clock out');
    },
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, []);

  const handleClockIn = () => {
    const data: ClockInDto = {
      latitude: location?.lat,
      longitude: location?.lng,
      deviceInfo: navigator.userAgent,
    };
    clockInMutation.mutate(data);
  };

  const handleClockOut = () => {
    clockOutMutation.mutate({});
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-12 bg-gray-200 rounded"></div>
        </div>
      </Card>
    );
  }

  const isClockedIn = todayAttendance?.clockIn && !todayAttendance?.clockOut;
  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Card className="p-6">
      <div className="text-center">
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-1">Current Time</p>
          <p className="text-3xl font-bold text-gray-900">{currentTime}</p>
        </div>

        <div className="mb-6">
          {todayAttendance?.clockIn && (
            <div className="mb-2">
              <p className="text-sm text-gray-600">Clock In</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(todayAttendance.clockIn).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          )}
          {todayAttendance?.clockOut && (
            <div>
              <p className="text-sm text-gray-600">Clock Out</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(todayAttendance.clockOut).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          )}
        </div>

        {!isClockedIn && !todayAttendance?.clockOut && (
          <Button
            size="lg"
            onClick={handleClockIn}
            disabled={clockInMutation.isPending}
            className="w-full mb-2"
          >
            {clockInMutation.isPending ? 'Clocking In...' : 'Clock In'}
          </Button>
        )}

        {isClockedIn && (
          <Button
            size="lg"
            variant="outline"
            onClick={handleClockOut}
            disabled={clockOutMutation.isPending}
            className="w-full"
          >
            {clockOutMutation.isPending ? 'Clocking Out...' : 'Clock Out'}
          </Button>
        )}

        {todayAttendance?.clockOut && (
          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-green-800">
              You have completed your attendance for today.
            </p>
          </div>
        )}

        {todayAttendance?.isLate && (
          <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-800">⚠️ You were late today</p>
          </div>
        )}
      </div>
    </Card>
  );
}
