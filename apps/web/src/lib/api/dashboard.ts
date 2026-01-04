import apiClient from './client';

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  presentToday: number;
  absentToday: number;
  pendingLeaves: number;
  totalDepartments: number;
  monthlyPayroll: number;
  attendanceRate: number;
}

export interface AttendanceTrend {
  date: string;
  present: number;
  absent: number;
  onLeave: number;
}

export interface DepartmentStats {
  id: string;
  name: string;
  employeeCount: number;
  presentCount: number;
  attendanceRate: number;
}

export interface RecentActivity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  user?: {
    name: string;
    employeeCode: string;
  };
}

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
  },

  getAttendanceTrend: async (days: number = 30): Promise<AttendanceTrend[]> => {
    const response = await apiClient.get(`/dashboard/attendance-trend?days=${days}`);
    return response.data;
  },

  getDepartmentStats: async (): Promise<DepartmentStats[]> => {
    const response = await apiClient.get('/dashboard/department-stats');
    return response.data;
  },

  getRecentActivity: async (limit: number = 10): Promise<RecentActivity[]> => {
    const response = await apiClient.get(`/dashboard/recent-activity?limit=${limit}`);
    return response.data;
  },
};

