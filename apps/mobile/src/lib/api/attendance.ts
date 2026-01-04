import apiClient from './client';

export interface ClockInDto {
  latitude?: number;
  longitude?: number;
  location?: string;
  deviceInfo?: string;
  photo?: string;
}

export interface ClockOutDto {
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  clockIn?: string;
  clockOut?: string;
  workHours: number;
  status: string;
  isLate: boolean;
  isEarlyDeparture: boolean;
  overtimeHours: number;
}

export const attendanceApi = {
  clockIn: async (data: ClockInDto & { photoFile?: { uri: string; type: string; name: string } }): Promise<AttendanceRecord> => {
    if (data.photoFile) {
      // Upload with FormData for file
      const formData = new FormData();
      formData.append('latitude', data.latitude?.toString() || '');
      formData.append('longitude', data.longitude?.toString() || '');
      formData.append('location', data.location || '');
      formData.append('deviceInfo', data.deviceInfo || 'Mobile App');
      formData.append('photo', {
        uri: data.photoFile.uri,
        type: data.photoFile.type,
        name: data.photoFile.name,
      } as any);

      const response = await apiClient.post('/attendance/clock-in', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } else {
      // Regular JSON request
      const response = await apiClient.post('/attendance/clock-in', data);
      return response.data;
    }
  },

  clockOut: async (data: ClockOutDto): Promise<AttendanceRecord> => {
    const response = await apiClient.post('/attendance/clock-out', data);
    return response.data;
  },

  getToday: async (): Promise<AttendanceRecord> => {
    const response = await apiClient.get('/attendance/today');
    return response.data;
  },

  getHistory: async (params?: { startDate?: string; endDate?: string }): Promise<{
    data: AttendanceRecord[];
  }> => {
    const response = await apiClient.get('/attendance/history', { params });
    return response.data;
  },
};

