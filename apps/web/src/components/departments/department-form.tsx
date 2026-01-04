import { useForm } from 'react-hook-form';
import { departmentsApi, CreateDepartmentDto, UpdateDepartmentDto } from '../../lib/api/departments';
import Button from '../ui/button';
import Input from '../ui/input';
import { useEffect } from 'react';
import { Department } from '../../types';

interface DepartmentFormProps {
  department?: Department;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function DepartmentForm({
  department,
  onSubmit,
  onCancel,
}: DepartmentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateDepartmentDto>({
    defaultValues: department
      ? {
          name: department.name,
          code: department.code,
          description: department.description,
          isActive: true,
        }
      : {
          isActive: true,
        },
  });

  useEffect(() => {
    if (department) {
      reset({
        name: department.name,
        code: department.code,
        description: department.description,
        isActive: true,
      });
    }
  }, [department, reset]);

  const onSubmitForm = async (data: CreateDepartmentDto) => {
    try {
      // TODO: Get companyId from user context or settings
      const companyId = 'default-company-id'; // This should come from user context
      
      if (department) {
        await departmentsApi.update(department.id, { ...data, companyId });
      } else {
        await departmentsApi.create({ ...data, companyId });
      }
      onSubmit();
    } catch (error: any) {
      console.error('Error saving department:', error);
      alert(error.response?.data?.message || 'Failed to save department');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Department Name *
        </label>
        <Input
          {...register('name', { required: 'Department name is required' })}
          placeholder="e.g., Engineering"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Code
        </label>
        <Input
          {...register('code')}
          placeholder="e.g., ENG"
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
          placeholder="Department description..."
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
          {isSubmitting ? 'Saving...' : department ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}




