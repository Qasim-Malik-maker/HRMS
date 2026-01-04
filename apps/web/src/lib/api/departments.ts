import apiClient from './client';
import { Department } from '../../types';

export interface Designation {
  id: string;
  title: string;
  code?: string;
  level?: string;
  department: {
    id: string;
    name: string;
  };
  minSalary?: number;
  maxSalary?: number;
  requiredExperience?: number;
  description?: string;
  isActive: boolean;
}

export interface CreateDepartmentDto {
  companyId: string;
  name: string;
  code?: string;
  description?: string;
  parentId?: string;
  headId?: string;
  budget?: number;
  isActive?: boolean;
}

export interface UpdateDepartmentDto extends Partial<CreateDepartmentDto> {}

export interface CreateDesignationDto {
  departmentId: string;
  title: string;
  code?: string;
  level?: string;
  minSalary?: number;
  maxSalary?: number;
  requiredExperience?: number;
  description?: string;
  isActive?: boolean;
}

export interface UpdateDesignationDto extends Partial<CreateDesignationDto> {}

export const departmentsApi = {
  // Department CRUD
  getAll: async (companyId?: string): Promise<Department[]> => {
    const response = await apiClient.get('/departments', {
      params: { companyId },
    });
    // Handle both {data: [...]} and [...] response formats
    return Array.isArray(response.data) ? response.data : (response.data?.data || []);
  },

  getById: async (id: string): Promise<Department> => {
    const response = await apiClient.get(`/departments/${id}`);
    return response.data;
  },

  create: async (data: CreateDepartmentDto): Promise<Department> => {
    const response = await apiClient.post('/departments', data);
    return response.data;
  },

  update: async (id: string, data: UpdateDepartmentDto): Promise<Department> => {
    const response = await apiClient.patch(`/departments/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/departments/${id}`);
  },

  getEmployees: async (id: string) => {
    const response = await apiClient.get(`/departments/${id}/employees`);
    return response.data;
  },

  // Designation CRUD
  getDesignations: async (departmentId?: string): Promise<Designation[]> => {
    const response = await apiClient.get('/departments/designations', {
      params: { departmentId },
    });
    // Handle both {data: [...]} and [...] response formats
    return Array.isArray(response.data) ? response.data : (response.data?.data || []);
  },

  getDesignationById: async (id: string): Promise<Designation> => {
    const response = await apiClient.get(`/departments/designations/${id}`);
    return response.data;
  },

  createDesignation: async (data: CreateDesignationDto): Promise<Designation> => {
    const response = await apiClient.post('/departments/designations', data);
    return response.data;
  },

  updateDesignation: async (
    id: string,
    data: UpdateDesignationDto
  ): Promise<Designation> => {
    const response = await apiClient.patch(`/departments/designations/${id}`, data);
    return response.data;
  },

  deleteDesignation: async (id: string): Promise<void> => {
    await apiClient.delete(`/departments/designations/${id}`);
  },

  // Organization
  getHierarchy: async (companyId?: string) => {
    const response = await apiClient.get('/departments/organization/hierarchy', {
      params: { companyId },
    });
    return response.data;
  },

  getOrgChart: async (companyId?: string) => {
    const response = await apiClient.get('/departments/organization/chart', {
      params: { companyId },
    });
    return response.data;
  },
};

