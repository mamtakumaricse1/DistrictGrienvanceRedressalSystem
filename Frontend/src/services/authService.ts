import api from './api';
import { User, ApiResponse } from '../types';

export const authService = {
  login: (identifier: string, password: string) =>
    api.post<ApiResponse<{ accessToken: string; refreshToken: string; user: User }>>('/auth/login', { identifier, password }),

  register: (data: { fullName: string; email: string; mobile: string; password: string }) =>
    api.post<ApiResponse<{ userId: number }>>('/auth/register', data),

  verifyOtp: (data: { mobile?: string; email?: string; otp: string; purpose: string }) =>
    api.post('/auth/verify-otp', data),

  logout: () => api.post('/auth/logout'),

  sendOtp: (mobile?: string, email?: string) =>
    api.post('/auth/send-otp', { mobile, email }),
};
