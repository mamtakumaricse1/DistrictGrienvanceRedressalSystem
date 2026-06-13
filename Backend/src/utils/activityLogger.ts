import fs from 'fs';
import path from 'path';
import winston from 'winston';

const LOG_DIR = path.join(process.cwd(), 'logs');
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const SENSITIVE_KEYS = ['password', 'refreshtoken', 'accesstoken', 'otp', 'otpcode', 'token'];

function redactSensitive(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map(redactSensitive);
  if (typeof value !== 'object') return value;

  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.some((k) => key.toLowerCase().includes(k))) {
      result[key] = '[REDACTED]';
    } else if (typeof val === 'object' && val !== null) {
      result[key] = redactSensitive(val);
    } else {
      result[key] = val;
    }
  }
  return result;
}

export interface ActivityLogEntry {
  action: string;
  entityType?: string;
  entityId?: number | string;
  userId?: number;
  userRole?: string;
  ip?: string;
  userAgent?: string;
  method?: string;
  path?: string;
  statusCode?: number;
  success: boolean;
  details?: Record<string, unknown>;
}

const activityFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.json()
);

/** Dedicated logger for important business/security activities — written to logs/activity.log */
export const activityFileLogger = winston.createLogger({
  level: 'info',
  format: activityFormat,
  defaultMeta: { service: 'dgp-backend', logType: 'activity' },
  transports: [
    new winston.transports.File({ filename: path.join(LOG_DIR, 'activity.log') }),
  ],
});

export function logActivity(entry: ActivityLogEntry): void {
  const payload = {
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId,
    userId: entry.userId,
    userRole: entry.userRole,
    ip: entry.ip,
    userAgent: entry.userAgent,
    method: entry.method,
    path: entry.path,
    statusCode: entry.statusCode,
    success: entry.success,
    ...(entry.details ? { details: redactSensitive(entry.details) } : {}),
  };

  activityFileLogger.info(entry.action, payload);
}

export { redactSensitive };
