import { Response, NextFunction } from 'express';
import { AuditLog } from '../models';
import { AuthRequest } from '../types';
import { logActivity } from '../utils/activityLogger';
import { parseIdParam } from '../utils/params';

export function auditLog(action: string, entityType: string) {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    const originalJson = res.json.bind(res);
    res.json = function (body: unknown) {
      const success = res.statusCode >= 200 && res.statusCode < 300;
      const entityId = req.params.id ? parseIdParam(req.params.id) : undefined;

      if (success) {
        AuditLog.create({
          UserId: req.user?.userId,
          Action: action,
          EntityType: entityType,
          EntityId: entityId,
          NewValues: JSON.stringify(req.body),
          IpAddress: req.ip,
          UserAgent: req.headers['user-agent']?.substring(0, 500),
        }).catch(() => {});
      }

      logActivity({
        action,
        entityType,
        entityId,
        userId: req.user?.userId,
        userRole: req.user?.role,
        ip: req.ip,
        userAgent: req.headers['user-agent']?.substring(0, 500),
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        success,
        details: req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : undefined,
      });

      return originalJson(body);
    };
    next();
  };
}
