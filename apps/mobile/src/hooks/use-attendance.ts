import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attendanceApi, ClockInDto, ClockOutDto } from '../lib/api/attendance';
import { Alert } from 'react-native';

export function useTodayAttendance() {
  return useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: () => attendanceApi.getToday(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

export function useAttendanceHistory(params?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: ['attendance', 'history', params],
    queryFn: () => attendanceApi.getHistory(params),
  });
}

export function useClockIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ClockInDto) => attendanceApi.clockIn(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance', 'today'] });
      queryClient.invalidateQueries({ queryKey: ['attendance', 'history'] });
      Alert.alert('Success', 'Clocked in successfully!');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to clock in');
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
      Alert.alert('Success', 'Clocked out successfully!');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to clock out');
    },
  });
}

