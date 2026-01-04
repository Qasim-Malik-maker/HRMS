import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  leavesApi,
  CreateLeaveRequestDto,
  UpdateLeaveRequestDto,
  ApproveLeaveDto,
  RejectLeaveDto,
  LeaveQueryParams,
} from '../lib/api/leaves';
import toast from 'react-hot-toast';

export function useLeaves(params?: LeaveQueryParams) {
  return useQuery({
    queryKey: ['leaves', params],
    queryFn: () => leavesApi.getAll(params),
  });
}

export function useLeave(id: string) {
  return useQuery({
    queryKey: ['leaves', id],
    queryFn: () => leavesApi.getById(id),
    enabled: !!id,
  });
}

export function useLeaveBalance() {
  return useQuery({
    queryKey: ['leaves', 'balance'],
    queryFn: () => leavesApi.getBalance(),
  });
}

export function usePendingApprovals() {
  return useQuery({
    queryKey: ['leaves', 'pending-approvals'],
    queryFn: () => leavesApi.getPendingApprovals(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

export function useTeamLeaves(params?: LeaveQueryParams) {
  return useQuery({
    queryKey: ['leaves', 'team', params],
    queryFn: () => leavesApi.getTeamLeaves(params),
  });
}

export function useLeaveTypes() {
  return useQuery({
    queryKey: ['leave-types'],
    queryFn: () => leavesApi.getLeaveTypes(),
  });
}

export function useCreateLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLeaveRequestDto) => leavesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      queryClient.invalidateQueries({ queryKey: ['leaves', 'balance'] });
      toast.success('Leave request submitted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit leave request');
    },
  });
}

export function useUpdateLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLeaveRequestDto }) =>
      leavesApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      queryClient.invalidateQueries({ queryKey: ['leaves', variables.id] });
      toast.success('Leave request updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update leave request');
    },
  });
}

export function useCancelLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => leavesApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      queryClient.invalidateQueries({ queryKey: ['leaves', 'balance'] });
      toast.success('Leave request cancelled successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to cancel leave request');
    },
  });
}

export function useApproveLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ApproveLeaveDto }) =>
      leavesApi.approve(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      queryClient.invalidateQueries({ queryKey: ['leaves', 'pending-approvals'] });
      toast.success('Leave request approved');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to approve leave request');
    },
  });
}

export function useRejectLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: RejectLeaveDto }) =>
      leavesApi.reject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] });
      queryClient.invalidateQueries({ queryKey: ['leaves', 'pending-approvals'] });
      toast.success('Leave request rejected');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to reject leave request');
    },
  });
}

