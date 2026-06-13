import { QueryTypes } from 'sequelize';
import { config } from '../config';
import { sequelize, User, Role, Grievance } from '../models';
import { grievanceService } from '../services/grievanceService';
import { notificationService } from '../services/notificationService';
import { NotificationType, UserRole } from '../types';
import { logger } from '../utils/logger';
import { logActivity } from '../utils/activityLogger';

/**
 * SLA escalation background job.
 * Processes pending grievances per configured rules: 3d reminder, 7d nodal, 15d admin.
 *
 * NOTE: In multi-instance deployments, set ENABLE_ESCALATION_JOB=true on only ONE replica,
 * or migrate to a distributed job queue (BullMQ + Redis).
 */
export async function runEscalationJob(): Promise<void> {
  try {
    const pending = await sequelize.query<{
      GrievanceId: number;
      GrievanceNumber: string;
      DaysPending: number;
      EscalationAction: string;
    }>('EXEC sp_GetPendingEscalations', { type: QueryTypes.SELECT });

    const nodalRole = await Role.findOne({ where: { RoleName: UserRole.NODAL_OFFICER } });
    const adminRole = await Role.findOne({ where: { RoleName: UserRole.DISTRICT_ADMIN } });

    const nodalOfficer = nodalRole ? await User.findOne({ where: { RoleId: nodalRole.RoleId, IsActive: true } }) : null;
    const adminUser = adminRole ? await User.findOne({ where: { RoleId: adminRole.RoleId, IsActive: true } }) : null;

    for (const item of pending) {
      if (item.EscalationAction === 'REMINDER') {
        const grievance = await Grievance.findByPk(item.GrievanceId);
        if (grievance) {
          const citizen = await User.findByPk(grievance.CitizenId);
          if (citizen) {
            notificationService.notifyGrievanceEvent(
              citizen.UserId, citizen.Email, citizen.Mobile,
              NotificationType.REMINDER, item.GrievanceNumber, item.GrievanceId,
              `Your grievance has been pending for ${item.DaysPending} days`
            ).catch(() => {});
          }
        }
      } else if (item.EscalationAction === 'NODAL' && nodalOfficer) {
        await grievanceService.escalate(item.GrievanceId, nodalOfficer.UserId, 1, `Auto-escalated after ${item.DaysPending} days`);
      } else if (item.EscalationAction === 'ADMIN' && adminUser) {
        await grievanceService.escalate(item.GrievanceId, adminUser.UserId, 2, `Auto-escalated to DC Office after ${item.DaysPending} days`);
      }
    }

    logger.info(`Escalation job completed. Processed ${pending.length} items.`);
    logActivity({
      action: 'ESCALATION_JOB',
      entityType: 'System',
      success: true,
      details: { processedCount: pending.length },
    });
  } catch (error) {
    logger.error('Escalation job failed', { error });
    logActivity({
      action: 'ESCALATION_JOB',
      entityType: 'System',
      success: false,
      details: { error: error instanceof Error ? error.message : 'Unknown error' },
    });
  }
}

export function startEscalationScheduler(): void {
  runEscalationJob();
  setInterval(runEscalationJob, config.jobs.escalationIntervalMs);
}
