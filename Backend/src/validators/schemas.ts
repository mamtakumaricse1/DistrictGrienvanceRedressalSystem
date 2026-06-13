import * as yup from 'yup';
import { GrievanceStatusCode, UserRole } from '../types';

/**
 * Centralized request validation schemas.
 * All mutating API endpoints should validate input here before hitting services.
 */
export const registerSchema = yup.object({
  fullName: yup.string().trim().min(3).max(150).required(),
  email: yup.string().trim().email().max(150).required(),
  mobile: yup.string().trim().matches(/^[6-9]\d{9}$/, 'Invalid Indian mobile number').required(),
  password: yup.string().min(8).max(128)
    .matches(/[A-Z]/, 'Must contain uppercase')
    .matches(/[a-z]/, 'Must contain lowercase')
    .matches(/[0-9]/, 'Must contain number')
    .required(),
});

export const loginSchema = yup.object({
  identifier: yup.string().trim().required(),
  password: yup.string().required(),
});

export const verifyOtpSchema = yup.object({
  mobile: yup.string().trim().matches(/^[6-9]\d{9}$/).optional(),
  email: yup.string().trim().email().optional(),
  otp: yup.string().trim().length(6).required(),
  purpose: yup.string().oneOf(['REGISTRATION', 'LOGIN']).required(),
});

export const submitGrievanceSchema = yup.object({
  subject: yup.string().trim().min(10).max(255).required(),
  description: yup.string().trim().min(30).max(5000).required(),
  categoryId: yup.number().integer().positive().required(),
  location: yup.string().trim().max(255).optional(),
  priority: yup.string().oneOf(['LOW', 'NORMAL', 'HIGH']).optional(),
});

export const updateStatusSchema = yup.object({
  statusCode: yup.string().oneOf(Object.values(GrievanceStatusCode)).required(),
  remark: yup.string().trim().max(2000).optional(),
});

export const assignGrievanceSchema = yup.object({
  departmentId: yup.number().integer().positive().required(),
  officerId: yup.number().integer().positive().required(),
});

export const commentSchema = yup.object({
  comment: yup.string().trim().min(1).max(2000).required(),
  isInternal: yup.boolean().optional(),
});

export const feedbackSchema = yup.object({
  rating: yup.number().integer().min(1).max(5).required(),
  comments: yup.string().trim().max(2000).optional(),
  isSatisfied: yup.boolean().required(),
});

export const createOfficerSchema = yup.object({
  fullName: yup.string().trim().min(3).max(150).required(),
  email: yup.string().trim().email().required(),
  mobile: yup.string().trim().matches(/^[6-9]\d{9}$/).required(),
  password: yup.string().min(8).max(128).required(),
  roleName: yup.string().oneOf([
    UserRole.DEPARTMENT_OFFICER,
    UserRole.NODAL_OFFICER,
    UserRole.DISTRICT_ADMIN,
  ]).required(),
  departmentId: yup.number().integer().positive().when('roleName', {
    is: UserRole.DEPARTMENT_OFFICER,
    then: (s) => s.required('Department is required for department officers'),
    otherwise: (s) => s.optional(),
  }),
});

export const adminResetPasswordSchema = yup.object({
  password: yup.string().min(8).max(128).required(),
});

export const adminUpdateUserSchema = yup.object({
  fullName: yup.string().trim().min(3).max(150).optional(),
  email: yup.string().trim().email().optional(),
  mobile: yup.string().trim().matches(/^[6-9]\d{9}$/).optional(),
  isActive: yup.boolean().optional(),
  departmentId: yup.number().integer().positive().nullable().optional(),
});

export const searchGrievanceSchema = yup.object({
  grievanceNumber: yup.string().trim().max(20).optional(),
  citizenName: yup.string().trim().max(150).optional(),
  mobile: yup.string().trim().max(15).optional(),
  departmentId: yup.number().integer().positive().optional(),
  statusId: yup.number().integer().positive().optional(),
  categoryId: yup.number().integer().positive().optional(),
  dateFrom: yup.string().optional(),
  dateTo: yup.string().optional(),
  page: yup.number().integer().min(1).default(1),
  pageSize: yup.number().integer().min(1).max(100).default(20),
});
