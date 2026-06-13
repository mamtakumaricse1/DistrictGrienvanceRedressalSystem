export enum UserRole {
  CITIZEN = 'CITIZEN',
  DEPARTMENT_OFFICER = 'DEPARTMENT_OFFICER',
  NODAL_OFFICER = 'NODAL_OFFICER',
  DISTRICT_ADMIN = 'DISTRICT_ADMIN',
}

export interface User {
  userId: number;
  fullName: string;
  email: string;
  mobile: string;
  role: UserRole;
  departmentId?: number;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface Grievance {
  GrievanceId: number;
  GrievanceNumber: string;
  Subject: string;
  Description: string;
  StatusId: number;
  CategoryId: number;
  DepartmentId?: number;
  SubmittedAt: string;
  status?: { StatusName: string; StatusCode: string };
  category?: { CategoryName: string };
  department?: { DepartmentName: string };
  citizen?: { FullName: string; Mobile: string };
}

export interface Department {
  DepartmentId: number;
  DepartmentName: string;
  DepartmentCode: string;
  Description?: string;
  IsActive: boolean;
}

export interface Category {
  CategoryId: number;
  CategoryName: string;
  Description?: string;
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

export interface ChartData {
  statusDistribution: { name: string; value: number }[];
  monthlyTrends: { YearMonth: string; TotalSubmitted: number; TotalResolved: number }[];
  departmentSummary: { DepartmentName: string; TotalGrievances: number; PendingGrievances: number; ResolvedGrievances: number }[];
  categoryAnalysis: { CategoryName: string; TotalGrievances: number; Pending: number; Resolved: number }[];
  resolutionTime: { DepartmentName: string; AvgResolutionDays: number }[];
}

export interface Notification {
  NotificationId: number;
  Title: string;
  Message: string;
  Type: string;
  IsRead: boolean;
  SentAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: { page: number; pageSize: number; total: number; totalPages: number };
}
