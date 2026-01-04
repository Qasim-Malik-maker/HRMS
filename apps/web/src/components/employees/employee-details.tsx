import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmployee, useUploadEmployeePhoto } from '../../hooks/use-employees';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Button from '../ui/button';
import { format } from 'date-fns';

interface EmployeeDetailsProps {
  employeeId: string;
}

export default function EmployeeDetails({ employeeId }: EmployeeDetailsProps) {
  const navigate = useNavigate();
  const { data: employee, isLoading } = useEmployee(employeeId);
  const uploadPhoto = useUploadEmployeePhoto();
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const handlePhotoUpload = async () => {
    if (photoFile) {
      await uploadPhoto.mutateAsync({ id: employeeId, file: photoFile });
      setPhotoFile(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Loading employee details...</p>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Employee not found</p>
        <Button className="mt-4" onClick={() => navigate('/employees')}>
          Back to List
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {employee.firstName} {employee.lastName}
          </h1>
          <p className="mt-2 text-gray-600">{employee.employeeCode}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(`/employees/${employeeId}/edit`)}>
            Edit
          </Button>
          <Button variant="outline" onClick={() => navigate('/employees')}>
            Back to List
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 md:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Email</dt>
                  <dd className="mt-1 text-sm text-gray-900">{employee.email}</dd>
                </div>
                {employee.phone && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Phone</dt>
                    <dd className="mt-1 text-sm text-gray-900">{employee.phone}</dd>
                  </div>
                )}
                {employee.joiningDate && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Joining Date</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {format(new Date(employee.joiningDate), 'MMM dd, yyyy')}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-gray-500">Status</dt>
                  <dd className="mt-1">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        employee.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {employee.status}
                    </span>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Employment Information */}
          <Card>
            <CardHeader>
              <CardTitle>Employment Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 md:grid-cols-2">
                {employee.department && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Department</dt>
                    <dd className="mt-1 text-sm text-gray-900">{employee.department.name}</dd>
                  </div>
                )}
                {employee.designation && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Designation</dt>
                    <dd className="mt-1 text-sm text-gray-900">{employee.designation.title}</dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Photo */}
          <Card>
            <CardHeader>
              <CardTitle>Photo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {employee.photo ? (
                  <img
                    src={employee.photo}
                    alt={`${employee.firstName} ${employee.lastName}`}
                    className="w-full rounded-lg"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center rounded-lg bg-gray-100">
                    <span className="text-4xl text-gray-400">
                      {employee.firstName[0]}
                      {employee.lastName[0]}
                    </span>
                  </div>
                )}
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    className="text-sm"
                  />
                  {photoFile && (
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={handlePhotoUpload}
                      disabled={uploadPhoto.isPending}
                    >
                      {uploadPhoto.isPending ? 'Uploading...' : 'Upload Photo'}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

