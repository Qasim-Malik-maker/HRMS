import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateEmployee, useUpdateEmployee } from '../../hooks/use-employees';
import { useQuery } from '@tanstack/react-query';
import { departmentsApi } from '../../lib/api/departments';
import Button from '../ui/button';
import Input from '../ui/input';
import { CreateEmployeeDto } from '../../lib/api/employees';

const employeeSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  joiningDate: z.string().min(1, 'Joining date is required'),
  departmentId: z.string().min(1, 'Department is required'),
  designationId: z.string().min(1, 'Designation is required'),
  managerId: z.string().optional(),
  salary: z.number().optional(),
  employmentType: z.string().min(1, 'Employment type is required'),
  address: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

interface EmployeeFormProps {
  employeeId?: string;
  initialData?: Partial<CreateEmployeeDto>;
  onSuccess?: () => void;
}

export default function EmployeeForm({ employeeId, initialData, onSuccess }: EmployeeFormProps) {
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();

  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.getAll(),
  });

  const [selectedDepartment, setSelectedDepartment] = useState('');

  const { data: designations } = useQuery({
    queryKey: ['designations', selectedDepartment],
    queryFn: () => departmentsApi.getDesignations(selectedDepartment || undefined),
    enabled: !!selectedDepartment,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: initialData || {
      employmentType: 'FULL_TIME',
    },
  });

  const departmentId = watch('departmentId');

  useEffect(() => {
    if (departmentId) {
      setSelectedDepartment(departmentId);
    }
  }, [departmentId]);

  const onSubmit = async (data: EmployeeFormData) => {
    try {
      if (employeeId) {
        await updateEmployee.mutateAsync({ id: employeeId, data });
      } else {
        await createEmployee.mutateAsync(data);
      }
      onSuccess?.();
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Personal Information */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Personal Information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium">First Name *</label>
            <Input {...register('firstName')} />
            {errors.firstName && (
              <p className="text-sm text-red-600 mt-1">{errors.firstName.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">Last Name *</label>
            <Input {...register('lastName')} />
            {errors.lastName && (
              <p className="text-sm text-red-600 mt-1">{errors.lastName.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">Email *</label>
            <Input type="email" {...register('email')} />
            {errors.email && (
              <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <Input type="tel" {...register('phone')} />
          </div>
          <div>
            <label className="text-sm font-medium">Date of Birth</label>
            <Input type="date" {...register('dateOfBirth')} />
          </div>
          <div>
            <label className="text-sm font-medium">Joining Date *</label>
            <Input type="date" {...register('joiningDate')} />
            {errors.joiningDate && (
              <p className="text-sm text-red-600 mt-1">{errors.joiningDate.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Employment Information */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Employment Information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium">Department *</label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              {...register('departmentId')}
            >
              <option value="">Select Department</option>
              {(Array.isArray(departments) ? departments : departments?.data || []).map((dept: any) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
            {errors.departmentId && (
              <p className="text-sm text-red-600 mt-1">{errors.departmentId.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">Designation *</label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              {...register('designationId')}
              disabled={!selectedDepartment}
            >
              <option value="">Select Designation</option>
              {(Array.isArray(designations) ? designations : designations?.data || []).map((des: any) => (
                <option key={des.id} value={des.id}>
                  {des.title}
                </option>
              ))}
            </select>
            {errors.designationId && (
              <p className="text-sm text-red-600 mt-1">{errors.designationId.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">Employment Type *</label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              {...register('employmentType')}
            >
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERN">Intern</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Salary</label>
            <Input
              type="number"
              step="0.01"
              {...register('salary', { valueAsNumber: true })}
            />
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Address</h2>
        <div>
          <label className="text-sm font-medium">Address</label>
          <textarea
            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...register('address')}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onSuccess}>
          Cancel
        </Button>
        <Button type="submit" disabled={createEmployee.isPending || updateEmployee.isPending}>
          {createEmployee.isPending || updateEmployee.isPending
            ? 'Saving...'
            : employeeId
            ? 'Update Employee'
            : 'Create Employee'}
        </Button>
      </div>
    </form>
  );
}

