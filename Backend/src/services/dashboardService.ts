import { QueryTypes } from 'sequelize';
import { sequelize } from '../models';
import { JwtPayload, UserRole } from '../types';

/**
 * Dashboard analytics — all KPIs computed in SQL for O(1) memory regardless of grievance volume.
 */
export const dashboardService = {
  async getAdminKPIs() {
    const [result] = await sequelize.query<Record<string, number>>(
      'EXEC sp_GetAdminDashboardKPIs',
      { type: QueryTypes.SELECT }
    );
    return {
      totalGrievances: result?.TotalGrievances ?? 0,
      activeUsers: result?.ActiveUsers ?? 0,
      pendingCases: result?.PendingCases ?? 0,
      resolvedCases: result?.ResolvedCases ?? 0,
      slaBreaches: result?.SLABreaches ?? 0,
    };
  },

  async getCitizenKPIs(citizenId: number) {
    const [result] = await sequelize.query<Record<string, number>>(
      'EXEC sp_GetCitizenDashboardKPIs @CitizenId = :citizenId',
      { replacements: { citizenId }, type: QueryTypes.SELECT }
    );
    return {
      totalComplaints: result?.totalComplaints ?? 0,
      pending: result?.pending ?? 0,
      resolved: result?.resolved ?? 0,
      reopened: result?.reopened ?? 0,
    };
  },

  async getOfficerKPIs(user: JwtPayload) {
    const [result] = await sequelize.query<Record<string, number>>(
      'EXEC sp_GetOfficerDashboardKPIs @AssignedOfficerId = :officerId, @DepartmentId = :departmentId',
      {
        replacements: {
          officerId: user.role === UserRole.DEPARTMENT_OFFICER ? user.userId : null,
          departmentId: user.departmentId || null,
        },
        type: QueryTypes.SELECT,
      }
    );
    return {
      assignedCases: result?.assignedCases ?? 0,
      pendingCases: result?.pendingCases ?? 0,
      resolvedCases: result?.resolvedCases ?? 0,
      escalatedCases: result?.escalatedCases ?? 0,
    };
  },

  async getMonthlyTrends() {
    return sequelize.query('SELECT * FROM vw_MonthlyGrievanceTrends ORDER BY YearMonth', { type: QueryTypes.SELECT });
  },

  async getDepartmentSummary() {
    return sequelize.query('SELECT * FROM vw_DepartmentGrievanceSummary', { type: QueryTypes.SELECT });
  },

  async getCategoryAnalysis() {
    return sequelize.query('SELECT * FROM vw_CategoryAnalysis', { type: QueryTypes.SELECT });
  },

  async getResolutionTimeAnalysis() {
    return sequelize.query('SELECT * FROM vw_ResolutionTimeAnalysis', { type: QueryTypes.SELECT });
  },

  /** Status distribution via SQL GROUP BY — scales to millions of rows. */
  async getStatusDistribution(user: JwtPayload) {
    const replacements: Record<string, number | null> = {
      citizenId: null,
      officerId: null,
    };
    if (user.role === UserRole.CITIZEN) replacements.citizenId = user.userId;
    if (user.role === UserRole.DEPARTMENT_OFFICER) replacements.officerId = user.userId;

    const results = await sequelize.query<{ name: string; value: number }>(
      `SELECT s.StatusName AS name, COUNT(*) AS value
       FROM Grievances g
       INNER JOIN GrievanceStatus s ON g.StatusId = s.StatusId
       WHERE (:citizenId IS NULL OR g.CitizenId = :citizenId)
         AND (:officerId IS NULL OR g.AssignedOfficerId = :officerId)
       GROUP BY s.StatusName`,
      { replacements, type: QueryTypes.SELECT }
    );
    return results;
  },
};
