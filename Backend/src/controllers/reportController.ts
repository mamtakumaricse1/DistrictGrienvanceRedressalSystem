import { Response, NextFunction } from 'express';
import { reportService } from '../services/reportService';
import { AuthRequest } from '../types';
import { logActivity } from '../utils/activityLogger';

export const reportController = {
  async downloadPdf(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const type = req.params.type as 'daily' | 'weekly' | 'monthly' | 'department' | 'sla-breach' | 'feedback';
      await reportService.generatePdf(res, type, `${type.toUpperCase()} Report`);
      logActivity({
        action: 'DOWNLOAD_REPORT',
        entityType: 'Report',
        entityId: type,
        userId: req.user?.userId,
        userRole: req.user?.role,
        ip: req.ip,
        userAgent: req.headers['user-agent']?.substring(0, 500),
        method: req.method,
        path: req.originalUrl,
        statusCode: 200,
        success: true,
        details: { format: 'pdf', reportType: type },
      });
    } catch (error) { next(error); }
  },

  async downloadExcel(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const type = req.params.type as 'daily' | 'weekly' | 'monthly' | 'department' | 'sla-breach' | 'feedback';
      await reportService.generateExcel(res, type, `${type.toUpperCase()} Report`);
      logActivity({
        action: 'DOWNLOAD_REPORT',
        entityType: 'Report',
        entityId: type,
        userId: req.user?.userId,
        userRole: req.user?.role,
        ip: req.ip,
        userAgent: req.headers['user-agent']?.substring(0, 500),
        method: req.method,
        path: req.originalUrl,
        statusCode: 200,
        success: true,
        details: { format: 'excel', reportType: type },
      });
    } catch (error) { next(error); }
  },
};
