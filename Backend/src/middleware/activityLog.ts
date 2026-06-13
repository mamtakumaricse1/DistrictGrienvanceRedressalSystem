import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { logActivity } from '../utils/activityLogger';
import { parseIdParam } from '../utils/params';

function resolveEntityId(req: AuthRequest): number | string | undefined {
  if (req.params.id) {
    try {
      return parseIdParam(req.params.id);
    } catch {
      return req.params.id;
    }
  }
  if (req.params.number) return req.params.number;
  return undefined;
}

function extractEntityIdFromBody(body: unknown): number | string | undefined {
  if (!body || typeof body !== 'object' || !('data' in body)) return undefined;
  const data = (body as { data: unknown }).data;
  if (!data || typeof data !== 'object') return undefined;

  const record = data as Record<string, unknown>;
  if (typeof record.GrievanceId === 'number') return record.GrievanceId;
  if (typeof record.UserId === 'number') return record.UserId;
  if (typeof record.userId === 'number') return record.userId;
  if (typeof record.GrievanceNumber === 'string') return record.GrievanceNumber;
  return undefined;
}

/** Logs important activity to logs/activity.log on each successful response. */
export function activityLog(action: string, entityType?: string) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const originalJson = res.json.bind(res);
    res.json = function (body: unknown) {
      const success = res.statusCode >= 200 && res.statusCode < 300;
      logActivity({
        action,
        entityType,
        entityId: resolveEntityId(req) ?? extractEntityIdFromBody(body),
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
