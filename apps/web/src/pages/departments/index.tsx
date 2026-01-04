import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import DepartmentList from '../../components/departments/department-list';
import DepartmentForm from '../../components/departments/department-form';
import DesignationForm from '../../components/departments/designation-form';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import Button from '../../components/ui/button';
import toast from 'react-hot-toast';
import { departmentsApi } from '../../lib/api/departments';
import { Department } from '../../types';

type ViewMode = 'list' | 'create' | 'edit' | 'designation';

export default function DepartmentsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [selectedDesignation, setSelectedDesignation] = useState<any>(null);

  const { data: department } = useQuery({
    queryKey: ['department', selectedDeptId],
    queryFn: () => departmentsApi.getById(selectedDeptId!),
    enabled: viewMode === 'edit' && !!selectedDeptId,
  });

  const handleCreate = () => {
    setSelectedDeptId(null);
    setViewMode('create');
  };

  const handleEdit = (id: string) => {
    setSelectedDeptId(id);
    setViewMode('edit');
  };

  const handleCreateDesignation = (departmentId: string) => {
    setSelectedDeptId(departmentId);
    setSelectedDesignation(null);
    setViewMode('designation');
  };

  const handleFormSubmit = () => {
    queryClient.invalidateQueries({ queryKey: ['departments'] });
    queryClient.invalidateQueries({ queryKey: ['designations'] });
    queryClient.invalidateQueries({ queryKey: ['department', selectedDeptId] });
    toast.success(
      viewMode === 'create'
        ? 'Department created successfully'
        : viewMode === 'edit'
        ? 'Department updated successfully'
        : 'Designation saved successfully'
    );
    setViewMode('list');
    setSelectedDeptId(null);
    setSelectedDesignation(null);
  };

  const handleViewEmployees = (id: string) => {
    navigate(`/employees?departmentId=${id}`);
  };

  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            {viewMode === 'create' ? 'Create Department' : 'Edit Department'}
          </h1>
          <Button variant="outline" onClick={() => setViewMode('list')}>
            Back to List
          </Button>
        </div>
        <Card className="p-6">
          <DepartmentForm
            department={viewMode === 'edit' ? department : undefined}
            onSubmit={handleFormSubmit}
            onCancel={() => setViewMode('list')}
          />
        </Card>
      </div>
    );
  }

  if (viewMode === 'designation' && selectedDeptId) {
    return (
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            {selectedDesignation ? 'Edit Designation' : 'Create Designation'}
          </h1>
          <Button variant="outline" onClick={() => setViewMode('list')}>
            Back to List
          </Button>
        </div>
        <Card className="p-6">
          <DesignationForm
            designation={selectedDesignation}
            departmentId={selectedDeptId}
            onSubmit={handleFormSubmit}
            onCancel={() => setViewMode('list')}
          />
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
        <Button onClick={handleCreate}>+ Create Department</Button>
      </div>
      <DepartmentList
        onEdit={handleEdit}
        onViewEmployees={handleViewEmployees}
        onCreateDesignation={handleCreateDesignation}
      />
    </div>
  );
}

