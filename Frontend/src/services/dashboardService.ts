import api from './api';
import { DashboardKPIs, ChartData, ApiResponse } from '../types';

export const dashboardService = {
  getKPIs: () => api.get<ApiResponse<DashboardKPIs>>('/dashboard/kpis'),
  getCharts: () => api.get<ApiResponse<ChartData>>('/dashboard/charts'),
};
