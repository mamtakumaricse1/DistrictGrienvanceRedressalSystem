import app from './app';
import { config, validateProductionConfig } from './config';
import { connectDatabase } from './config/database';
import './models';
import { startEscalationScheduler } from './jobs/escalationJob';
import { logger } from './utils/logger';
import fs from 'fs';
import path from 'path';

async function bootstrap() {
  validateProductionConfig();

  const logsDir = path.join(process.cwd(), 'logs');
  if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

  const uploadsDir = config.upload.path;
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

  await connectDatabase();

  // Only one instance should run escalation in multi-replica deployments
  if (config.env !== 'test' && config.jobs.enableEscalation) {
    startEscalationScheduler();
    logger.info('Escalation scheduler enabled');
  }

  const server = app.listen(config.port, () => {
    logger.info(`DGP Server running on port ${config.port}`, { env: config.env });
    logger.info('Activity log: logs/activity.log');
    if (!config.isProduction) {
      logger.info(`Swagger docs: http://localhost:${config.port}/api-docs`);
    }
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(
        `Port ${config.port} is already in use. Stop the other process or change PORT in .env. ` +
        `Windows: netstat -ano | findstr ":${config.port}" then taskkill /PID <pid> /F`
      );
    } else {
      logger.error('Server failed to start', { error: err });
    }
    process.exit(1);
  });
}

bootstrap().catch((error) => {
  logger.error('Failed to start server', { error });
  process.exit(1);
});
