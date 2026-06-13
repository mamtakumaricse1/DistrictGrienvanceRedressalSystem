import { Sequelize, Options } from 'sequelize';
import { config } from './index';
import { logger } from '../utils/logger';

/**
 * Sequelize connection with configurable pool sizing.
 * SQL Server Express uses named instance SQLEXPRESS on a dynamic port (not 1433).
 * Set DB_INSTANCE=SQLEXPRESS or DB_USE_WINDOWS_AUTH=true for local Windows dev.
 */
const dialectOptions: Record<string, unknown> = {
  encrypt: true,
  trustServerCertificate: config.db.trustServerCertificate,
  requestTimeout: 30000,
};

if (config.db.instance) {
  dialectOptions.instanceName = config.db.instance;
}

if (config.db.useWindowsAuth) {
  dialectOptions.trustedConnection = true;
}

const sequelizeOptions: Options = {
  dialect: 'mssql',
  host: config.db.host,
  database: config.db.name,
  dialectOptions: { options: dialectOptions },
  logging: config.env === 'development' ? (msg) => logger.debug(msg) : false,
  pool: {
    max: config.db.poolMax,
    min: config.db.poolMin,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: true,
    underscored: false,
    createdAt: 'CreatedAt',
    updatedAt: 'UpdatedAt',
  },
};

// Port only for default instance; named instances use SQL Browser
if (!config.db.instance) {
  sequelizeOptions.port = config.db.port;
}

// Windows auth omits username/password
if (!config.db.useWindowsAuth) {
  sequelizeOptions.username = config.db.user;
  sequelizeOptions.password = config.db.password;
}

export const sequelize = new Sequelize(sequelizeOptions);

export async function connectDatabase(): Promise<void> {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established successfully', {
      poolMax: config.db.poolMax,
      instance: config.db.instance || 'default',
      windowsAuth: config.db.useWindowsAuth,
    });
  } catch (error) {
    const code = (error as { parent?: { code?: string } })?.parent?.code;
    logger.error('Unable to connect to database', { error, code });
    if (code === 'ESOCKET') {
      logger.error(
        'ESOCKET: Cannot reach SQL Server. Check: (1) SQL Server service is Running, ' +
        '(2) SQL Server Browser is Running, (3) DB_INSTANCE=SQLEXPRESS for Express edition, ' +
        '(4) TCP/IP enabled in SQL Server Configuration Manager. Run: npm run db:test'
      );
    }
    throw error;
  }
}

/** Used by /health/ready for load balancer and Kubernetes probes. */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await sequelize.authenticate();
    return true;
  } catch {
    return false;
  }
}
