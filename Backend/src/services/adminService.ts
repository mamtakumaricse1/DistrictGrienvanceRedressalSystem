import bcrypt from 'bcrypt';
import { Op } from 'sequelize';
import { User, Role, Department, GrievanceCategory, SLAConfiguration, AuditLog } from '../models';
import { AppError } from '../middleware/errorHandler';
import { UserRole } from '../types';

const SALT_ROUNDS = 12;

export const adminService = {
  async getUsers(page = 1, pageSize = 20, roleFilter?: string) {
    const where: Record<string, unknown> = {};
    const include = [{ model: Role, as: 'role' }, { model: Department, as: 'department' }];

    if (roleFilter) {
      const role = await Role.findOne({ where: { RoleName: roleFilter } });
      if (role) where.RoleId = role.RoleId;
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      include,
      attributes: { exclude: ['PasswordHash', 'RefreshToken'] },
      offset: (page - 1) * pageSize,
      limit: pageSize,
      order: [['CreatedAt', 'DESC']],
    });

    return { data: rows, pagination: { page, pageSize, total: count, totalPages: Math.ceil(count / pageSize) } };
  },

  async createOfficer(data: { fullName: string; email: string; mobile: string; password: string; roleName: string; departmentId?: number }) {
    const existing = await User.findOne({ where: { [Op.or]: [{ Email: data.email }, { Mobile: data.mobile }] } });
    if (existing) throw new AppError('Email or mobile already exists', 409);

    const role = await Role.findOne({ where: { RoleName: data.roleName } });
    if (!role) throw new AppError('Invalid role', 400);

    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
    return User.create({
      RoleId: role.RoleId,
      DepartmentId: data.departmentId,
      FullName: data.fullName,
      Email: data.email,
      Mobile: data.mobile,
      PasswordHash: passwordHash,
      IsEmailVerified: true,
      IsMobileVerified: true,
    });
  },

  async updateUser(userId: number, data: Partial<{ fullName: string; email: string; mobile: string; isActive: boolean; departmentId: number | null }>) {
    const user = await User.findByPk(userId, { include: [{ model: Role, as: 'role' }] });
    if (!user) throw new AppError('User not found', 404);

    const roleName = (user as User & { role?: Role }).role?.RoleName;
    if (roleName === UserRole.CITIZEN) {
      throw new AppError('Citizen accounts are self-registered. Use deactivate only if needed.', 400);
    }

    if (data.fullName) user.FullName = data.fullName;
    if (data.email) user.Email = data.email;
    if (data.mobile) user.Mobile = data.mobile;
    if (data.isActive !== undefined) user.IsActive = data.isActive;
    if (data.departmentId !== undefined) user.DepartmentId = data.departmentId ?? undefined;
    await user.save();
    return user;
  },

  /** Admin-only password reset for staff accounts (not citizens). */
  async resetStaffPassword(userId: number, password: string) {
    const user = await User.findByPk(userId, { include: [{ model: Role, as: 'role' }] });
    if (!user) throw new AppError('User not found', 404);

    const roleName = (user as User & { role?: Role }).role?.RoleName;
    if (roleName === UserRole.CITIZEN) {
      throw new AppError('Cannot reset citizen passwords from admin panel', 400);
    }

    user.PasswordHash = await bcrypt.hash(password, SALT_ROUNDS);
    user.RefreshToken = undefined;
    user.RefreshTokenExpiry = undefined;
    await user.save();
    return user;
  },

  async getDepartments() {
    return Department.findAll({ where: { IsActive: true }, order: [['DepartmentName', 'ASC']] });
  },

  async createDepartment(data: { departmentName: string; departmentCode: string; description?: string }) {
    return Department.create({
      DepartmentName: data.departmentName,
      DepartmentCode: data.departmentCode,
      Description: data.description,
    });
  },

  async updateDepartment(departmentId: number, data: Partial<{ departmentName: string; description: string; isActive: boolean; headOfficerId: number }>) {
    const dept = await Department.findByPk(departmentId);
    if (!dept) throw new AppError('Department not found', 404);
    if (data.departmentName) dept.DepartmentName = data.departmentName;
    if (data.description !== undefined) dept.Description = data.description;
    if (data.isActive !== undefined) dept.IsActive = data.isActive;
    if (data.headOfficerId) dept.HeadOfficerId = data.headOfficerId;
    await dept.save();
    return dept;
  },

  async getCategories() {
    return GrievanceCategory.findAll({ where: { IsActive: true }, order: [['CategoryName', 'ASC']] });
  },

  async createCategory(data: { categoryName: string; description?: string }) {
    return GrievanceCategory.create({
      CategoryName: data.categoryName,
      Description: data.description,
    });
  },

  async getSLAConfig() {
    return SLAConfiguration.findAll({ where: { IsActive: true } });
  },

  async updateSLAConfig(configId: number, data: Partial<{ reminderDays: number; escalationNodalDays: number; escalationAdminDays: number; resolutionDays: number }>) {
    const sla = await SLAConfiguration.findByPk(configId);
    if (!sla) throw new AppError('SLA config not found', 404);
    if (data.reminderDays) sla.ReminderDays = data.reminderDays;
    if (data.escalationNodalDays) sla.EscalationNodalDays = data.escalationNodalDays;
    if (data.escalationAdminDays) sla.EscalationAdminDays = data.escalationAdminDays;
    if (data.resolutionDays) sla.ResolutionDays = data.resolutionDays;
    await sla.save();
    return sla;
  },

  async getAuditLogs(page = 1, pageSize = 50) {
    const { count, rows } = await AuditLog.findAndCountAll({
      include: [{ model: User, as: 'user', attributes: ['FullName', 'Email'] }],
      offset: (page - 1) * pageSize,
      limit: pageSize,
      order: [['CreatedAt', 'DESC']],
    });
    return { data: rows, pagination: { page, pageSize, total: count, totalPages: Math.ceil(count / pageSize) } };
  },

  async getRoles() {
    return Role.findAll({ where: { IsActive: true } });
  },
};
