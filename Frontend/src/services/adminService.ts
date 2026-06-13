import api from './api';
import { Department, Category, ApiResponse } from '../types';

export const adminService = {
  getUsers: (params?: { page?: number; pageSize?: number; role?: string }) =>
    api.get('/admin/users', { params }),

  createOfficer: (data: Record<string, unknown>) => api.post('/admin/users', data),

  updateUser: (id: number, data: Record<string, unknown>) => api.put(`/admin/users/${id}`, data),

  resetStaffPassword: (id: number, password: string) =>
    api.put(`/admin/users/${id}/password`, { password }),

  getDepartments: () => api.get<ApiResponse<Department[]>>('/admin/departments'),

  createDepartment: (data: { departmentName: string; departmentCode: string; description?: string }) =>
    api.post('/admin/departments', data),

  updateDepartment: (id: number, data: Record<string, unknown>) => api.put(`/admin/departments/${id}`, data),

  getCategories: () => api.get<ApiResponse<Category[]>>('/admin/categories'),

  createCategory: (data: { categoryName: string; description?: string }) =>
    api.post('/admin/categories', data),

  getSLAConfig: () => api.get('/admin/sla'),

  updateSLAConfig: (id: number, data: Record<string, unknown>) => api.put(`/admin/sla/${id}`, data),

  getAuditLogs: (params?: { page?: number }) => api.get('/admin/audit-logs', { params }),

  getRoles: () => api.get('/admin/roles'),
};
