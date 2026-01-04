import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/layout/main-layout';
import ProtectedRoute from '../../components/auth/protected-route';
import EmployeeForm from '../../components/employees/employee-form';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

export default function NewEmployeePage() {
  const navigate = useNavigate();

  return (
    <ProtectedRoute requiredRole={['HR', 'ADMIN']}>
      <MainLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Add New Employee</h1>
            <p className="mt-2 text-gray-600">Create a new employee record</p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Employee Information</CardTitle>
            </CardHeader>
            <CardContent>
              <EmployeeForm onSuccess={() => navigate('/employees')} />
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}

