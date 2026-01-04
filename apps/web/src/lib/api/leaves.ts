import apiClient from './client';
import { LeaveRequest } from '../../types';

export interface CreateLeaveRequestDto {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  isHalfDay?: boolean;
  reason: string;
  attachment?: string;
}

export interface UpdateLeaveRequestDto extends Partial<CreateLeaveRequestDto> {}

export interface ApproveLeaveDto {
  comment?: string;
}

export interface RejectLeaveDto {
  comment: string;
}

export interface LeaveQueryParams {
  status?: string;
  leaveTypeId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface LeavesResponse {
  data: LeaveRequest[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface LeaveBalance {
  leaveType: {
    id: string;
    name: string;
    code: string;
    maxDays: number;
  };
  totalDays: number;
  usedDays: number;
  availableDays: number;
  carryForward: number;
  encashed: number;
}

export interface LeaveType {
  id: string;
  name: string;
  code: string;
  maxDays: number;
  carryForward: boolean;
  isPaid: boolean;
  requiresApproval: boolean;
}

export const leavesApi = {
  create: async (data: CreateLeaveRequestDto): Promise<LeaveRequest> => {
    const response = await apiClient.post('/leaves', data);
    return response.data;
  },

  getAll: async (params?: LeaveQueryParams): Promise<LeavesResponse> => {
    const response = await apiClient.get('/leaves', { params });
    return response.data;
  },

  getById: async (id: string): Promise<LeaveRequest> => {
    const response = await apiClient.get(`/leaves/${id}`);
    return response.data;
  },

  update: async (id: string, data: UpdateLeaveRequestDto): Promise<LeaveRequest> => {
    const response = await apiClient.patch(`/leaves/${id}`, data);
    return response.data;
  },

  cancel: async (id: string): Promise<void> => {
    await apiClient.delete(`/leaves/${id}`);
  },

  approve: async (id: string, data: ApproveLeaveDto): Promise<void> => {
    await apiClient.post(`/leaves/${id}/approve`, data);
  },

  reject: async (id: string, data: RejectLeaveDto): Promise<void> => {
    await apiClient.post(`/leaves/${id}/reject`, data);
  },

  getBalance: async (): Promise<{ data: LeaveBalance[] }> => {
    const response = await apiClient.get('/leaves/balance');
    return response.data;
  },

  getPendingApprovals: async (): Promise<{ data: any[] }> => {
    const response = await apiClient.get('/leaves/pending-approvals');
    return response.data;
  },

  getTeamLeaves: async (params?: LeaveQueryParams): Promise<LeavesResponse> => {
    const response = await apiClient.get('/leaves/team', { params });
    return response.data;
  },

  getLeaveTypes: async (): Promise<{ data: LeaveType[] }> => {
    const response = await apiClient.get('/leave-types');
    return response.data;
  },
};

