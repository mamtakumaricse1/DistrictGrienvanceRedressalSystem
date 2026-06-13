import { Response, NextFunction } from 'express';
import { dashboardService } from '../services/dashboardService';
import { AuthRequest, UserRole } from '../types';

export const dashboardController = {
  async getKPIs(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      let data;
      switch (req.user!.role) {
        case UserRole.CITIZEN:
          data = await dashboardService.getCitizenKPIs(req.user!.userId);
          break;
        case UserRole.DEPARTMENT_OFFICER:
        case UserRole.NODAL_OFFICER:
          data = await dashboardService.getOfficerKPIs(req.user!);
          break;
        case UserRole.DISTRICT_ADMIN:
          data = await dashboardService.getAdminKPIs();
          break;
        default:
          data = {};
      }
      res.json({ success: true, data });
    } catch (error) { next(error); }
  },

  async getCharts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const [statusDistribution, monthlyTrends, departmentSummary, categoryAnalysis, resolutionTime] = await Promise.all([
        dashboardService.getStatusDistribution(req.user!),
        dashboardService.getMonthlyTrends(),
        dashboardService.getDepartmentSummary(),
        dashboardService.getCategoryAnalysis(),
        dashboardService.getResolutionTimeAnalysis(),
      ]);
      res.json({
        success: true,
        data: { statusDistribution, monthlyTrends, departmentSummary, categoryAnalysis, resolutionTime },
      });
    } catch (error) { next(error); }
  },
};
