import { Request } from 'express';

export enum UserRole {
  CITIZEN = 'CITIZEN',
  DEPARTMENT_OFFICER = 'DEPARTMENT_OFFICER',
  NODAL_OFFICER = 'NODAL_OFFICER',
  DISTRICT_ADMIN = 'DISTRICT_ADMIN',
}

export enum GrievanceStatusCode {
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  INFO_REQUIRED = 'INFO_REQUIRED',
  ACTION_TAKEN = 'ACTION_TAKEN',
  RESOLVED = 'RESOLVED',
  REOPENED = 'REOPENED',
  CLOSED = 'CLOSED',
  ESCALATED = 'ESCALATED',
}

export enum NotificationType {
  GRIEVANCE_SUBMITTED = 'GRIEVANCE_SUBMITTED',
  GRIEVANCE_ASSIGNED = 'GRIEVANCE_ASSIGNED',
  GRIEVANCE_ESCALATED = 'GRIEVANCE_ESCALATED',
  GRIEVANCE_RESOLVED = 'GRIEVANCE_RESOLVED',
  GRIEVANCE_REOPENED = 'GRIEVANCE_REOPENED',
  GRIEVANCE_CLOSED = 'GRIEVANCE_CLOSED',
  INFO_REQUIRED = 'INFO_REQUIRED',
  REMINDER = 'REMINDER',
}

export interface JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
  departmentId?: number;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface GrievanceSearchParams {
  grievanceNumber?: string;
  citizenName?: string;
  mobile?: string;
  departmentId?: number;
  statusId?: number;
  categoryId?: number;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export interface DashboardKPIs {
  totalGrievances?: number;
  activeUsers?: number;
  pendingCases?: number;
  resolvedCases?: number;
  slaBreaches?: number;
  assignedCases?: number;
  escalatedCases?: number;
  totalComplaints?: number;
  pending?: number;
  resolved?: number;
  reopened?: number;
}
