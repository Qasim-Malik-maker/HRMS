import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmployees } from '../../hooks/use-employees';
import { useDeleteEmployee } from '../../hooks/use-employees';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Button from '../ui/button';
import Input from '../ui/input';
import { Employee } from '../../types';

export default function EmployeeList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    departmentId: '',
    status: '',
    employmentType: '',
  });

  // Clean filters - remove empty strings completely
  const cleanFilters: any = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) {
      cleanFilters[key] = value;
    }
  });

  const queryParams: any = {
    page,
    limit: 20,
  };
  
  if (search && search.trim() !== '') {
    queryParams.search = search;
  }
  
  Object.assign(queryParams, cleanFilters);

  const { data, isLoading, error } = useEmployees(queryParams);

  const deleteEmployee = useDeleteEmployee();

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      await deleteEmployee.mutateAsync(id);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      ACTIVE: 'bg-green-100 text-green-800',
      INACTIVE: 'bg-gray-100 text-gray-800',
      TERMINATED: 'bg-red-100 text-red-800',
    };
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${
          colors[status] || colors.INACTIVE
        }`}
      >
        {status}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Loading employees...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600">Error loading employees</p>
          <p className="text-sm text-gray-500 mt-2">
            {(error as any)?.response?.data?.message || (error as any)?.message || 'Unknown error'}
          </p>
        </div>
      </div>
    );
  }

  // Debug: Log data structure
  console.log('Employee List Data:', { 
    data, 
    hasData: !!data, 
    hasDataArray: !!data?.data, 
    dataLength: data?.data?.length,
    dataKeys: data ? Object.keys(data) : [],
    meta: data?.meta,
    dataType: typeof data,
    dataIsArray: Array.isArray(data)
  });
  
  // If data is an array instead of {data: [], meta: {}}, handle it
  const employeesData = Array.isArray(data) ? data : (data?.data || []);
  const employeesMeta = Array.isArray(data) ? { total: data.length, page: 1, limit: data.length, totalPages: 1 } : (data?.meta || { total: 0 });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employees</h1>
          <p className="mt-2 text-gray-600">Manage your employee records</p>
        </div>
        <Button onClick={() => navigate('/employees/new')}>Add Employee</Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-4">
            <Input
              placeholder="Search employees..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={filters.status}
              onChange={(e) => {
                setFilters({ ...filters, status: e.target.value });
                setPage(1);
              }}
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="TERMINATED">Terminated</option>
            </select>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={filters.employmentType}
              onChange={(e) => {
                setFilters({ ...filters, employmentType: e.target.value });
                setPage(1);
              }}
            >
              <option value="">All Types</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
            </select>
            <Button
              variant="outline"
              onClick={() => {
                setFilters({ departmentId: '', status: '', employmentType: '' });
                setSearch('');
                setPage(1);
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Employee Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {employeesMeta.total || 0} Employee{employeesMeta.total !== 1 ? 's' : ''}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 text-sm font-medium text-gray-700">Employee</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-700">Code</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-700">Department</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-700">Designation</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-700">Status</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {!employeesData || employeesData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No employees found
                      {data && (
                        <div className="mt-2 text-xs text-gray-400">
                          Debug: data exists, but employeesData is empty
                        </div>
                      )}
                    </td>
                  </tr>
                ) : (
                  employeesData.map((employee: Employee) => (
                    <tr key={employee.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                            <span className="text-sm font-medium text-blue-700">
                              {employee.firstName[0]}
                              {employee.lastName[0]}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {employee.firstName} {employee.lastName}
                            </div>
                            <div className="text-sm text-gray-500">{employee.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-sm text-gray-600">{employee.employeeCode}</td>
                      <td className="p-3 text-sm text-gray-600">
                        {employee.department?.name || '-'}
                      </td>
                      <td className="p-3 text-sm text-gray-600">
                        {employee.designation?.title || '-'}
                      </td>
                      <td className="p-3">{getStatusBadge(employee.status)}</td>
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/employees/${employee.id}`)}
                          >
                            View
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/employees/${employee.id}/edit`)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(employee.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {employeesMeta && employeesMeta.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, employeesMeta.total)} of{' '}
                {employeesMeta.total} employees
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(employeesMeta.totalPages, p + 1))}
                  disabled={page === employeesMeta.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

