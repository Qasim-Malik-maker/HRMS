export interface User {
  id: string;
  email: string;
  role: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  };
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

export interface LeaveRequest {
  id: string;
  leaveType: {
    id: string;
    name: string;
    code: string;
  };
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: string;
}

