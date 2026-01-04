import { useParams } from 'react-router-dom';
import MainLayout from '../../components/layout/main-layout';
import ProtectedRoute from '../../components/auth/protected-route';
import EmployeeDetails from '../../components/employees/employee-details';

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <ProtectedRoute>
        <MainLayout>
          <div className="text-center py-12">
            <p className="text-gray-600">Invalid employee ID</p>
          </div>
        </MainLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole={['HR', 'ADMIN', 'MANAGER']}>
      <MainLayout>
        <EmployeeDetails employeeId={id} />
      </MainLayout>
    </ProtectedRoute>
  );
}

