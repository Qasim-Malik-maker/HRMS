import { useForm } from 'react-hook-form';
import {
  departmentsApi,
  CreateDesignationDto,
  UpdateDesignationDto,
  Designation,
} from '../../lib/api/departments';
import Button from '../ui/button';
import Input from '../ui/input';
import { useEffect } from 'react';

interface DesignationFormProps {
  designation?: Designation;
  departmentId: string;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function DesignationForm({
  designation,
  departmentId,
  onSubmit,
  onCancel,
}: DesignationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateDesignationDto>({
    defaultValues: designation
      ? {
          title: designation.title,
          code: designation.code,
          level: designation.level,
          minSalary: designation.minSalary,
          maxSalary: designation.maxSalary,
          requiredExperience: designation.requiredExperience,
          description: designation.description,
          isActive: designation.isActive,
        }
      : {
          isActive: true,
        },
  });

  useEffect(() => {
    if (designation) {
      reset({
        title: designation.title,
        code: designation.code,
        level: designation.level,
        minSalary: designation.minSalary,
        maxSalary: designation.maxSalary,
        requiredExperience: designation.requiredExperience,
        description: designation.description,
        isActive: designation.isActive,
      });
    }
  }, [designation, reset]);

  const onSubmitForm = async (data: CreateDesignationDto) => {
    try {
      if (designation) {
        await departmentsApi.updateDesignation(designation.id, {
          ...data,
          departmentId,
        });
      } else {
        await departmentsApi.createDesignation({ ...data, departmentId });
      }
      onSubmit();
    } catch (error: any) {
      console.error('Error saving designation:', error);
      alert(error.response?.data?.message || 'Failed to save designation');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title *
        </label>
        <Input
          {...register('title', { required: 'Title is required' })}
          placeholder="e.g., Senior Software Engineer"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Code
          </label>
          <Input {...register('code')} placeholder="e.g., SSE" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Level
          </label>
          <Input {...register('level')} placeholder="e.g., Senior" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Min Salary
          </label>
          <Input
            type="number"
            {...register('minSalary', { valueAsNumber: true, min: 0 })}
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Max Salary
          </label>
          <Input
            type="number"
            {...register('maxSalary', { valueAsNumber: true, min: 0 })}
            placeholder="0"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Required Experience (years)
        </label>
        <Input
          type="number"
          {...register('requiredExperience', { valueAsNumber: true, min: 0 })}
          placeholder="0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="Designation description..."
        />
      </div>

      <div className="flex items-center gap-4">
        <input
          type="checkbox"
          id="isActive"
          {...register('isActive')}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
          Active
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : designation ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}




