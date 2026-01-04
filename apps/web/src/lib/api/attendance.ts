import apiClient from './client';
import { AttendanceRecord } from '../../types';

export interface ClockInDto {
  latitude?: number;
  longitude?: number;
  location?: string;
  deviceInfo?: string;
  ipAddress?: string;
  photo?: string;
}

export interface ClockOutDto {
  notes?: string;
}

export interface AttendanceQueryParams {
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface AttendanceResponse {
  data: AttendanceRecord[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface MonthlySummary {
  month: string;
  workingDays: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  halfDays: number;
  lateArrivals: number;
  earlyDepartures: number;
  totalWorkHours: number;
  totalOvertimeHours: number;
  attendanceRate: string;
}

export const attendanceApi = {
  clockIn: async (data: ClockInDto): Promise<AttendanceRecord> => {
    const response = await apiClient.post('/attendance/clock-in', data);
    return response.data;
  },

  clockOut: async (data: ClockOutDto): Promise<AttendanceRecord> => {
    const response = await apiClient.post('/attendance/clock-out', data);
    return response.data;
  },

  getToday: async (): Promise<AttendanceRecord> => {
    const response = await apiClient.get('/attendance/today');
    return response.data;
  },

  getHistory: async (params?: AttendanceQueryParams): Promise<AttendanceResponse> => {
    const response = await apiClient.get('/attendance/history', { params });
    return response.data;
  },

  getMonthSummary: async (month: string): Promise<MonthlySummary> => {
    const response = await apiClient.get(`/attendance/summary/${month}`);
    return response.data;
  },

  getDailyReport: async (date: string, departmentId?: string): Promise<any> => {
    const response = await apiClient.get('/attendance/reports/daily', {
      params: { date, departmentId },
    });
    return response.data;
  },

  getMonthlyReport: async (month: string, departmentId?: string): Promise<any> => {
    const response = await apiClient.get('/attendance/reports/monthly', {
      params: { month, departmentId },
    });
    return response.data;
  },
};

