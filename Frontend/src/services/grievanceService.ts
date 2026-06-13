import api from './api';
import { Grievance, ApiResponse } from '../types';

export const grievanceService = {
  submit: (data: { subject: string; description: string; categoryId: number; location?: string }) =>
    api.post<ApiResponse<Grievance>>('/grievances', data),

  getById: (id: number) => api.get<ApiResponse<Grievance>>(`/grievances/${id}`),

  search: (params: Record<string, string | number | undefined>) =>
    api.get<ApiResponse<Grievance[]>>('/grievances/search', { params }),

  track: (number: string) => api.get<ApiResponse<Grievance>>(`/grievances/track/${number}`),

  updateStatus: (id: number, statusCode: string, remark?: string) =>
    api.put(`/grievances/${id}/status`, { statusCode, remark }),

  assign: (id: number, departmentId: number, officerId: number) =>
    api.put(`/grievances/${id}/assign`, { departmentId, officerId }),

  addComment: (id: number, comment: string, isInternal?: boolean) =>
    api.post(`/grievances/${id}/comments`, { comment, isInternal }),

  reopen: (id: number, reason: string) => api.post(`/grievances/${id}/reopen`, { reason }),

  submitFeedback: (id: number, data: { rating: number; comments?: string; isSatisfied: boolean }) =>
    api.post(`/grievances/${id}/feedback`, data),

  uploadAttachment: (id: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/grievances/${id}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getAcknowledgement: (id: number) => api.get(`/grievances/${id}/acknowledgement`),
};
