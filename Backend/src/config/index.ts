import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction,
  port: parseInt(process.env.PORT || '5000', 10),
  db: {
    host: process.env.DB_HOST || 'localhost',
    /** Named instance e.g. SQLEXPRESS — required when not using default port 1433 */
    instance: process.env.DB_INSTANCE || '',
    port: parseInt(process.env.DB_PORT || '1433', 10),
    name: process.env.DB_NAME || 'DistrictGrievancePortal',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    /** Windows integrated auth — useful for local SQL Express dev (sqlcmd -E) */
    useWindowsAuth: process.env.DB_USE_WINDOWS_AUTH === 'true',
    poolMax: parseInt(process.env.DB_POOL_MAX || '50', 10),
    poolMin: parseInt(process.env.DB_POOL_MIN || '5', 10),
    trustServerCertificate: process.env.DB_TRUST_CERT !== 'false',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-jwt-secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  upload: {
    path: process.env.UPLOAD_PATH || path.join(process.cwd(), 'uploads'),
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'],
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'noreply@dgp.gov.in',
  },
  sms: {
    apiUrl: process.env.SMS_API_URL || '',
    apiKey: process.env.SMS_API_KEY || '',
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '200', 10),
  },
  /** Escalation job interval — disable duplicate runs when scaling horizontally via ENABLE_ESCALATION_JOB=false */
  jobs: {
    enableEscalation: process.env.ENABLE_ESCALATION_JOB !== 'false',
    escalationIntervalMs: parseInt(process.env.ESCALATION_INTERVAL_MS || '3600000', 10),
  },
  /** Set DISABLE_OTP=false to require OTP on citizen registration/login */
  auth: {
    disableOtp: process.env.DISABLE_OTP !== 'false',
  },
};

/** Fail fast in production if insecure defaults are still in use. */
export function validateProductionConfig(): void {
  if (!isProduction) return;

  const insecureSecrets = ['dev-jwt-secret', 'dev-refresh-secret', 'your-jwt-secret-change-in-production'];
  if (insecureSecrets.includes(config.jwt.secret) || insecureSecrets.includes(config.jwt.refreshSecret)) {
    throw new Error('Production requires strong JWT_SECRET and JWT_REFRESH_SECRET environment variables');
  }
  if (!config.db.password) {
    throw new Error('Production requires DB_PASSWORD');
  }
}
