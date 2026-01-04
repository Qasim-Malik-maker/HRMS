import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../../../components/layout/main-layout';
import ProtectedRoute from '../../../components/auth/protected-route';
import EmployeeForm from '../../../components/employees/employee-form';
import { useEmployee } from '../../../hooks/use-employees';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';

export default function EditEmployeePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: employee, isLoading } = useEmployee(id || '');

  if (!id) {
    return (
      <ProtectedRoute requiredRole={['HR', 'ADMIN']}>
        <MainLayout>
          <div className="text-center py-12">
            <p className="text-gray-600">Invalid employee ID</p>
          </div>
        </MainLayout>
      </ProtectedRoute>
    );
  }

  if (isLoading) {
    return (
      <ProtectedRoute requiredRole={['HR', 'ADMIN']}>
        <MainLayout>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="mt-4 text-gray-600">Loading employee...</p>
            </div>
          </div>
        </MainLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole={['HR', 'ADMIN']}>
      <MainLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Employee</h1>
            <p className="mt-2 text-gray-600">Update employee information</p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Employee Information</CardTitle>
            </CardHeader>
            <CardContent>
              <EmployeeForm
                employeeId={id}
                initialData={employee}
                onSuccess={() => navigate(`/employees/${id}`)}
              />
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}

