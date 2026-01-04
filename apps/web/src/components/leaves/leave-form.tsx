import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateLeave, useUpdateLeave, useLeaveTypes } from '../../hooks/use-leaves';
import { CreateLeaveRequestDto } from '../../lib/api/leaves';
import Button from '../ui/button';
import Input from '../ui/input';
import { format, differenceInDays, addDays } from 'date-fns';

const leaveSchema = z
  .object({
    leaveTypeId: z.string().min(1, 'Leave type is required'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    isHalfDay: z.boolean().optional(),
    reason: z.string().min(10, 'Reason must be at least 10 characters'),
    attachment: z.string().optional(),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: 'End date must be after start date',
    path: ['endDate'],
  });

type LeaveFormData = z.infer<typeof leaveSchema>;

interface LeaveFormProps {
  leaveId?: string;
  initialData?: Partial<CreateLeaveRequestDto>;
  onSuccess?: () => void;
}

export default function LeaveForm({ leaveId, initialData, onSuccess }: LeaveFormProps) {
  const createLeave = useCreateLeave();
  const updateLeave = useUpdateLeave();
  const { data: leaveTypes } = useLeaveTypes();
  const [totalDays, setTotalDays] = useState(0);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LeaveFormData>({
    resolver: zodResolver(leaveSchema),
    defaultValues: initialData || {
      isHalfDay: false,
    },
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const isHalfDay = watch('isHalfDay');

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end >= start) {
        const days = differenceInDays(end, start) + 1;
        setTotalDays(isHalfDay ? 0.5 : days);
      }
    }
  }, [startDate, endDate, isHalfDay]);

  const onSubmit = async (data: LeaveFormData) => {
    try {
      if (leaveId) {
        await updateLeave.mutateAsync({ id: leaveId, data });
      } else {
        await createLeave.mutateAsync(data);
      }
      onSuccess?.();
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Leave Type */}
      <div>
        <label className="text-sm font-medium mb-2 block">Leave Type *</label>
        <select
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          {...register('leaveTypeId')}
        >
          <option value="">Select Leave Type</option>
          {leaveTypes?.data.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name} ({type.maxDays} days)
            </option>
          ))}
        </select>
        {errors.leaveTypeId && (
          <p className="text-sm text-red-600 mt-1">{errors.leaveTypeId.message}</p>
        )}
      </div>

      {/* Dates */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm font-medium mb-2 block">Start Date *</label>
          <Input
            type="date"
            min={format(new Date(), 'yyyy-MM-dd')}
            {...register('startDate')}
          />
          {errors.startDate && (
            <p className="text-sm text-red-600 mt-1">{errors.startDate.message}</p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">End Date *</label>
          <Input
            type="date"
            min={startDate || format(new Date(), 'yyyy-MM-dd')}
            {...register('endDate')}
          />
          {errors.endDate && (
            <p className="text-sm text-red-600 mt-1">{errors.endDate.message}</p>
          )}
        </div>
      </div>

      {/* Half Day */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isHalfDay"
          {...register('isHalfDay')}
          className="h-4 w-4 rounded border-gray-300"
        />
        <label htmlFor="isHalfDay" className="text-sm font-medium">
          Half Day Leave
        </label>
      </div>

      {/* Total Days */}
      {totalDays > 0 && (
        <div className="p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-900">
            Total Days: <span className="font-semibold">{totalDays}</span>
          </p>
        </div>
      )}

      {/* Reason */}
      <div>
        <label className="text-sm font-medium mb-2 block">Reason *</label>
        <textarea
          className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          {...register('reason')}
          placeholder="Please provide a reason for your leave request..."
        />
        {errors.reason && (
          <p className="text-sm text-red-600 mt-1">{errors.reason.message}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onSuccess}>
          Cancel
        </Button>
        <Button type="submit" disabled={createLeave.isPending || updateLeave.isPending}>
          {createLeave.isPending || updateLeave.isPending
            ? 'Submitting...'
            : leaveId
            ? 'Update Leave'
            : 'Submit Leave Request'}
        </Button>
      </div>
    </form>
  );
}

