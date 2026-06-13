import { QueryTypes } from 'sequelize';
import { sequelize, Grievance, GrievanceStatus, GrievanceCategory, Department, User, GrievanceComment, Feedback, Escalation, SLAConfiguration } from '../models';
import { AppError } from '../middleware/errorHandler';
import { GrievanceSearchParams, GrievanceStatusCode, JwtPayload, NotificationType, UserRole } from '../types';
import { notificationService } from './notificationService';
import { sanitizeFields } from '../utils/sanitize';

/** Generates unique reference via DB stored procedure — atomic, avoids race conditions. */
async function generateGrievanceNumber(): Promise<string> {
  const [result] = await sequelize.query<{ GrievanceNumber: string }>(
    `DECLARE @num NVARCHAR(20); EXEC sp_GenerateGrievanceNumber @GrievanceNumber = @num OUTPUT; SELECT @num AS GrievanceNumber;`,
    { type: QueryTypes.SELECT }
  );
  return result.GrievanceNumber;
}

async function getStatusByCode(code: GrievanceStatusCode) {
  const status = await GrievanceStatus.findOne({ where: { StatusCode: code } });
  if (!status) throw new AppError(`Status ${code} not found`, 500);
  return status;
}

/** Enforce row-level access before any grievance mutation. */
async function assertGrievanceAccess(grievanceId: number, user: JwtPayload, action: string): Promise<Grievance> {
  const grievance = await Grievance.findByPk(grievanceId);
  if (!grievance) throw new AppError('Grievance not found', 404);

  if (user.role === UserRole.CITIZEN && grievance.CitizenId !== user.userId) {
    throw new AppError('Access denied', 403);
  }
  if (user.role === UserRole.DEPARTMENT_OFFICER) {
    const inDepartment = grievance.DepartmentId === user.departmentId;
    const isAssigned = grievance.AssignedOfficerId === user.userId;
    if (!inDepartment && !isAssigned) throw new AppError('Access denied', 403);
  }

  return grievance;
}

export const grievanceService = {
  async submit(data: { subject: string; description: string; categoryId: number; location?: string; priority?: string }, citizenId: number) {
    const clean = sanitizeFields(data, ['subject', 'description', 'location']);

    const status = await getStatusByCode(GrievanceStatusCode.SUBMITTED);
    const grievanceNumber = await generateGrievanceNumber();

    const sla = await SLAConfiguration.findOne({ where: { IsActive: true }, order: [['SLAConfigId', 'ASC']] });
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (sla?.ResolutionDays || 30));

    const grievance = await Grievance.create({
      GrievanceNumber: grievanceNumber,
      CitizenId: citizenId,
      CategoryId: clean.categoryId,
      StatusId: status.StatusId,
      Subject: clean.subject,
      Description: clean.description,
      Location: clean.location,
      Priority: clean.priority || 'NORMAL',
      DueDate: dueDate,
    });

    const citizen = await User.findByPk(citizenId);
    if (citizen) {
      notificationService.notifyGrievanceEvent(
        citizenId, citizen.Email, citizen.Mobile,
        NotificationType.GRIEVANCE_SUBMITTED, grievanceNumber, grievance.GrievanceId
      ).catch(() => {});
    }

    return grievance;
  },

  async getById(grievanceId: number, user: JwtPayload) {
    const grievance = await Grievance.findByPk(grievanceId, {
      include: [
        { model: User, as: 'citizen', attributes: ['UserId', 'FullName', 'Email', 'Mobile'] },
        { model: Department, as: 'department' },
        { model: GrievanceCategory, as: 'category' },
        { model: GrievanceStatus, as: 'status' },
        { model: User, as: 'assignedOfficer', attributes: ['UserId', 'FullName'] },
        {
          model: GrievanceComment,
          as: 'comments',
          include: [{ model: User, as: 'user', attributes: ['FullName'] }],
          // Citizens must not see internal officer remarks
          ...(user.role === UserRole.CITIZEN ? { where: { IsInternal: false }, required: false } : {}),
        },
        { model: Feedback, as: 'feedback' },
      ],
    });

    if (!grievance) throw new AppError('Grievance not found', 404);

    if (user.role === UserRole.CITIZEN && grievance.CitizenId !== user.userId) {
      throw new AppError('Access denied', 403);
    }
    if (user.role === UserRole.DEPARTMENT_OFFICER) {
      const inDept = grievance.DepartmentId === user.departmentId;
      const assigned = grievance.AssignedOfficerId === user.userId;
      if (!inDept && !assigned) throw new AppError('Access denied', 403);
    }

    return grievance;
  },

  /**
   * Paginated search delegated to stored procedure.
   * Role filters applied at DB level for correct pagination at scale.
   */
  async search(params: GrievanceSearchParams, user: JwtPayload) {
    const page = Math.max(1, params.page || 1);
    const pageSize = Math.min(100, Math.max(1, params.pageSize || 20));

    let citizenId: number | null = null;
    let assignedOfficerId: number | null = null;
    let departmentId: number | null = params.departmentId || null;

    if (user.role === UserRole.CITIZEN) {
      citizenId = user.userId;
    } else if (user.role === UserRole.DEPARTMENT_OFFICER) {
      // Officers see only grievances assigned to them (not AND department filter)
      assignedOfficerId = user.userId;
    }
    // NODAL_OFFICER and DISTRICT_ADMIN: no citizen/officer filter — see all grievances

    const results = await sequelize.query(
      `EXEC sp_SearchGrievances
        @GrievanceNumber = :grievanceNumber,
        @CitizenName = :citizenName,
        @Mobile = :mobile,
        @DepartmentId = :departmentId,
        @StatusId = :statusId,
        @CategoryId = :categoryId,
        @DateFrom = :dateFrom,
        @DateTo = :dateTo,
        @CitizenId = :citizenId,
        @AssignedOfficerId = :assignedOfficerId,
        @PageNumber = :page,
        @PageSize = :pageSize`,
      {
        replacements: {
          grievanceNumber: params.grievanceNumber || null,
          citizenName: params.citizenName || null,
          mobile: params.mobile || null,
          departmentId,
          statusId: params.statusId || null,
          categoryId: params.categoryId || null,
          dateFrom: params.dateFrom || null,
          dateTo: params.dateTo || null,
          citizenId,
          assignedOfficerId,
          page,
          pageSize,
        },
        type: QueryTypes.SELECT,
      }
    );

    const data = results as Record<string, unknown>[];
    const total = data.length > 0 ? (data[0].TotalCount as number) : 0;
    return { data, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
  },

  async assign(grievanceId: number, departmentId: number, officerId: number, nodalOfficerId: number) {
    const grievance = await Grievance.findByPk(grievanceId);
    if (!grievance) throw new AppError('Grievance not found', 404);

    const status = await getStatusByCode(GrievanceStatusCode.ASSIGNED);
    grievance.DepartmentId = departmentId;
    grievance.AssignedOfficerId = officerId;
    grievance.NodalOfficerId = nodalOfficerId;
    grievance.StatusId = status.StatusId;
    grievance.AssignedAt = new Date();
    await grievance.save();

    const citizen = await User.findByPk(grievance.CitizenId);
    const officer = await User.findByPk(officerId);
    if (citizen) {
      notificationService.notifyGrievanceEvent(
        citizen.UserId, citizen.Email, citizen.Mobile,
        NotificationType.GRIEVANCE_ASSIGNED, grievance.GrievanceNumber, grievanceId,
        `Assigned to ${officer?.FullName || 'department officer'}`
      ).catch(() => {});
    }
    if (officer) {
      notificationService.createInAppNotification(
        officer.UserId, 'New Assignment', `Grievance ${grievance.GrievanceNumber} assigned to you`,
        NotificationType.GRIEVANCE_ASSIGNED, grievanceId
      ).catch(() => {});
    }

    return grievance;
  },

  async updateStatus(grievanceId: number, statusCode: GrievanceStatusCode, user: JwtPayload, remark?: string) {
    await assertGrievanceAccess(grievanceId, user, 'updateStatus');
    const grievance = await Grievance.findByPk(grievanceId);
    if (!grievance) throw new AppError('Grievance not found', 404);

    const status = await getStatusByCode(statusCode);
    grievance.StatusId = status.StatusId;

    if (statusCode === GrievanceStatusCode.RESOLVED) grievance.ResolvedAt = new Date();
    if (statusCode === GrievanceStatusCode.CLOSED) grievance.ClosedAt = new Date();

    await grievance.save();

    if (remark) {
      await GrievanceComment.create({
        GrievanceId: grievanceId,
        UserId: user.userId,
        Comment: sanitizeFields({ comment: remark }, ['comment']).comment,
        IsInternal: false,
      });
    }

    const citizen = await User.findByPk(grievance.CitizenId);
    if (citizen && statusCode === GrievanceStatusCode.RESOLVED) {
      notificationService.notifyGrievanceEvent(
        citizen.UserId, citizen.Email, citizen.Mobile,
        NotificationType.GRIEVANCE_RESOLVED, grievance.GrievanceNumber, grievanceId
      ).catch(() => {});
    }

    return grievance;
  },

  async addComment(grievanceId: number, user: JwtPayload, comment: string, isInternal: boolean = false) {
    await assertGrievanceAccess(grievanceId, user, 'addComment');
    const clean = sanitizeFields({ comment }, ['comment']).comment;
    // Citizens cannot post internal comments
    const internal = user.role !== UserRole.CITIZEN && isInternal;
    return GrievanceComment.create({ GrievanceId: grievanceId, UserId: user.userId, Comment: clean, IsInternal: internal });
  },

  async reopen(grievanceId: number, citizenId: number, reason: string) {
    const grievance = await Grievance.findByPk(grievanceId);
    if (!grievance) throw new AppError('Grievance not found', 404);
    if (grievance.CitizenId !== citizenId) throw new AppError('Access denied', 403);

    const status = await getStatusByCode(GrievanceStatusCode.REOPENED);
    grievance.StatusId = status.StatusId;
    grievance.ReopenCount += 1;
    grievance.ResolvedAt = undefined;
    await grievance.save();

    const cleanReason = sanitizeFields({ reason }, ['reason']).reason;
    await GrievanceComment.create({ GrievanceId: grievanceId, UserId: citizenId, Comment: cleanReason, IsInternal: false });

    const citizen = await User.findByPk(citizenId);
    if (citizen) {
      notificationService.notifyGrievanceEvent(
        citizenId, citizen.Email, citizen.Mobile,
        NotificationType.GRIEVANCE_REOPENED, grievance.GrievanceNumber, grievanceId, cleanReason
      ).catch(() => {});
    }

    return grievance;
  },

  async submitFeedback(grievanceId: number, citizenId: number, data: { rating: number; comments?: string; isSatisfied: boolean }) {
    const grievance = await Grievance.findByPk(grievanceId);
    if (!grievance) throw new AppError('Grievance not found', 404);
    if (grievance.CitizenId !== citizenId) throw new AppError('Access denied', 403);

    const feedback = await Feedback.create({
      GrievanceId: grievanceId,
      CitizenId: citizenId,
      Rating: data.rating,
      Comments: data.comments ? sanitizeFields({ comments: data.comments }, ['comments']).comments : undefined,
      IsSatisfied: data.isSatisfied,
    });

    const status = await getStatusByCode(GrievanceStatusCode.CLOSED);
    grievance.StatusId = status.StatusId;
    grievance.ClosedAt = new Date();
    await grievance.save();

    return feedback;
  },

  async escalate(grievanceId: number, escalatedTo: number, level: number, reason: string) {
    const grievance = await Grievance.findByPk(grievanceId);
    if (!grievance) throw new AppError('Grievance not found', 404);

    const status = await getStatusByCode(GrievanceStatusCode.ESCALATED);
    grievance.StatusId = status.StatusId;
    grievance.IsEscalated = true;
    grievance.EscalationLevel = level;
    await grievance.save();

    await Escalation.create({
      GrievanceId: grievanceId,
      EscalationLevel: level,
      EscalatedTo: escalatedTo,
      Reason: sanitizeFields({ reason }, ['reason']).reason,
    });

    notificationService.createInAppNotification(
      escalatedTo, 'Grievance Escalated', `Grievance ${grievance.GrievanceNumber} escalated`,
      NotificationType.GRIEVANCE_ESCALATED, grievanceId
    ).catch(() => {});

    return grievance;
  },

  /** Public tracking — returns minimal fields only (no PII beyond status). */
  async trackByNumber(grievanceNumber: string) {
    const grievance = await Grievance.findOne({
      where: { GrievanceNumber: grievanceNumber },
      attributes: ['GrievanceId', 'GrievanceNumber', 'Subject', 'SubmittedAt', 'AssignedAt', 'ResolvedAt', 'ClosedAt'],
      include: [
        { model: GrievanceStatus, as: 'status', attributes: ['StatusName', 'StatusCode'] },
        { model: Department, as: 'department', attributes: ['DepartmentName'] },
        { model: GrievanceCategory, as: 'category', attributes: ['CategoryName'] },
      ],
    });
    if (!grievance) throw new AppError('Grievance not found', 404);
    return grievance;
  },

  async assertAccessForUpload(grievanceId: number, user: JwtPayload): Promise<void> {
    await assertGrievanceAccess(grievanceId, user, 'upload');
  },
};
