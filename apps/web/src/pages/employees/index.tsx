import MainLayout from '../../components/layout/main-layout';
import ProtectedRoute from '../../components/auth/protected-route';
import EmployeeList from '../../components/employees/employee-list';

export default function EmployeesPage() {
  return (
    <ProtectedRoute requiredRole={['HR', 'ADMIN', 'MANAGER']}>
      <MainLayout>
        <EmployeeList />
      </MainLayout>
    </ProtectedRoute>
  );
}

