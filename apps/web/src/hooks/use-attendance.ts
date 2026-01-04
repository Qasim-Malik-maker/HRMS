import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceApi, ClockInDto, ClockOutDto, AttendanceQueryParams } from '../lib/api/attendance';
import toast from 'react-hot-toast';

export function useTodayAttendance() {
  return useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: () => attendanceApi.getToday(),
    refetchInterval: 60000, // Refetch every minute
  });
}

export function useAttendanceHistory(params?: AttendanceQueryParams) {
  return useQuery({
    queryKey: ['attendance', 'history', params],
    queryFn: () => attendanceApi.getHistory(params),
  });
}

export function useMonthSummary(month: string) {
  return useQuery({
    queryKey: ['attendance', 'summary', month],
    queryFn: () => attendanceApi.getMonthSummary(month),
    enabled: !!month,
  });
}

export function useClockIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ClockInDto) => attendanceApi.clockIn(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance', 'today'] });
      queryClient.invalidateQueries({ queryKey: ['attendance', 'history'] });
      toast.success('Clocked in successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to clock in');
    },
  });
}

export function useClockOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ClockOutDto) => attendanceApi.clockOut(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance', 'today'] });
      queryClient.invalidateQueries({ queryKey: ['attendance', 'history'] });
      toast.success('Clocked out successfully!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to clock out');
    },
  });
}

