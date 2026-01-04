import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { departmentsApi, Designation } from '../../lib/api/departments';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Button from '../ui/button';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DepartmentListProps {
  onEdit: (id: string) => void;
  onViewEmployees: (id: string) => void;
  onCreateDesignation: (departmentId: string) => void;
}

export default function DepartmentList({
  onEdit,
  onViewEmployees,
  onCreateDesignation,
}: DepartmentListProps) {
  const queryClient = useQueryClient();
  const [expandedDept, setExpandedDept] = useState<string | null>(null);

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.getAll(),
  });

  const { data: designations = [] } = useQuery({
    queryKey: ['designations', expandedDept],
    queryFn: () => departmentsApi.getDesignations(expandedDept || undefined),
    enabled: !!expandedDept,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => departmentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Department deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete department');
    },
  });

  const deleteDesignationMutation = useMutation({
    mutationFn: (id: string) => departmentsApi.deleteDesignation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['designations'] });
      toast.success('Designation deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete designation');
    },
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-32 bg-gray-200 rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (departments.length === 0) {
    return (
      <Card className="text-center py-12">
        <p className="text-gray-500">No departments found. Create your first department!</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {departments.map((dept) => (
        <Card key={dept.id} className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold text-gray-900">{dept.name}</h3>
                {dept.code && (
                  <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded">
                    {dept.code}
                  </span>
                )}
              </div>
              {dept.description && (
                <p className="mt-1 text-sm text-gray-600">{dept.description}</p>
              )}
              <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                <span>{dept.employeeCount || 0} employees</span>
                {dept.head && (
                  <span>Head: {dept.head.name || dept.head.employeeCode}</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setExpandedDept(expandedDept === dept.id ? null : dept.id);
                }}
              >
                {expandedDept === dept.id ? 'Hide' : 'View'} Designations
              </Button>
              <Button variant="outline" size="sm" onClick={() => onViewEmployees(dept.id)}>
                Employees
              </Button>
              <Button variant="outline" size="sm" onClick={() => onEdit(dept.id)}>
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (confirm('Are you sure you want to delete this department?')) {
                    deleteMutation.mutate(dept.id);
                  }
                }}
              >
                Delete
              </Button>
            </div>
          </div>

          {expandedDept === dept.id && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">Designations</h4>
                <Button
                  size="sm"
                  onClick={() => onCreateDesignation(dept.id)}
                >
                  + Add Designation
                </Button>
              </div>
              <div className="space-y-2">
                {designations
                  .filter((d) => d.department.id === dept.id)
                  .map((designation) => (
                    <div
                      key={designation.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{designation.title}</p>
                        {designation.level && (
                          <p className="text-sm text-gray-500">Level: {designation.level}</p>
                        )}
                        {designation.minSalary && designation.maxSalary && (
                          <p className="text-sm text-gray-500">
                            Salary: ${designation.minSalary.toLocaleString()} - $
                            {designation.maxSalary.toLocaleString()}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this designation?')) {
                            deleteDesignationMutation.mutate(designation.id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  ))}
                {designations.filter((d) => d.department.id === dept.id).length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No designations yet. Add one to get started.
                  </p>
                )}
              </div>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}




