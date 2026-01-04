export interface User {
  id: string;
  email: string;
  role?: string; // For backward compatibility
  roles?: string[]; // Array of roles from backend
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
  };
}

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: {
    id: string;
    name: string;
  };
  designation?: {
    id: string;
    title: string;
  };
  status: string;
  joiningDate: string;
}

export interface Department {
  id: string;
  name: string;
  code?: string;
  description?: string;
  company?: {
    id: string;
    name: string;
  };
  parent?: {
    id: string;
    name: string;
  };
  head?: {
    id: string;
    name: string;
    employeeCode: string;
  };
  employeeCount: number;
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
  approvals: Array<{
    id: string;
    level: number;
    status: string;
    comment?: string;
  }>;
}

export interface Payroll {
  id: string;
  month: string;
  baseSalary: number;
  allowances: {
    total: number;
    breakdown: Array<{
      name: string;
      amount: number;
    }>;
  };
  deductions: {
    total: number;
    breakdown: Array<{
      name: string;
      amount: number;
    }>;
  };
  grossSalary: number;
  tax: {
    total: number;
    breakdown: Array<any>;
  };
  netSalary: number;
  payslipUrl?: string;
}

