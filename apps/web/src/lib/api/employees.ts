import apiClient from './client';
import { Employee } from '../../types';

export interface CreateEmployeeDto {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  joiningDate: string;
  departmentId: string;
  designationId: string;
  managerId?: string;
  salary?: number;
  employmentType: string;
  address?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
}

export interface UpdateEmployeeDto extends Partial<CreateEmployeeDto> {
  status?: string;
}

export interface EmployeeQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  departmentId?: string;
  designationId?: string;
  status?: string;
  employmentType?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface EmployeesResponse {
  data: Employee[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const employeesApi = {
  getAll: async (params?: EmployeeQueryParams): Promise<EmployeesResponse> => {
    try {
      // Remove empty string values from params to avoid 400 errors
      // Axios will serialize empty strings, so we need to remove them completely
      const cleanParams: any = {};
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          // Only include non-empty, non-null, non-undefined values
          if (value !== '' && value !== undefined && value !== null) {
            cleanParams[key] = value;
          }
        });
      }
      
      console.log('Employees API Request Params:', { original: params, cleaned: cleanParams });
      
      const response = await apiClient.get('/employees', { params: cleanParams });
      console.log('Employees API Response:', {
        status: response.status,
        data: response.data,
        hasData: !!response.data,
        hasDataArray: !!response.data?.data,
        dataLength: response.data?.data?.length,
        meta: response.data?.meta
      });
      return response.data;
    } catch (error: any) {
      console.error('Employees API Error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      throw error;
    }
  },

  getById: async (id: string): Promise<Employee> => {
    const response = await apiClient.get(`/employees/${id}`);
    return response.data;
  },

  create: async (data: CreateEmployeeDto): Promise<Employee> => {
    const response = await apiClient.post('/employees', data);
    return response.data;
  },

  update: async (id: string, data: UpdateEmployeeDto): Promise<Employee> => {
    const response = await apiClient.patch(`/employees/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/employees/${id}`);
  },

  uploadPhoto: async (id: string, file: File): Promise<{ photo: string }> => {
    const formData = new FormData();
    formData.append('photo', file);
    const response = await apiClient.post(`/employees/${id}/photo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  uploadDocument: async (
    id: string,
    file: File,
    documentType: string
  ): Promise<void> => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentType', documentType);
    await apiClient.post(`/employees/${id}/documents`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  getDocuments: async (id: string): Promise<any[]> => {
    const response = await apiClient.get(`/employees/${id}/documents`);
    return response.data;
  },

  getDirectory: async (): Promise<Employee[]> => {
    const response = await apiClient.get('/employees/directory');
    return response.data;
  },
};

