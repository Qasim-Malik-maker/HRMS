import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../lib/api/dashboard';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => dashboardApi.getStats(),
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
}

export function useAttendanceTrend(days: number = 30) {
  return useQuery({
    queryKey: ['dashboard', 'attendance-trend', days],
    queryFn: () => dashboardApi.getAttendanceTrend(days),
  });
}

export function useDepartmentStats() {
  return useQuery({
    queryKey: ['dashboard', 'department-stats'],
    queryFn: () => dashboardApi.getDepartmentStats(),
  });
}

export function useRecentActivity(limit: number = 10) {
  return useQuery({
    queryKey: ['dashboard', 'recent-activity', limit],
    queryFn: () => dashboardApi.getRecentActivity(limit),
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
  });
}

