import bcrypt from 'bcrypt';
import { connectDatabase, sequelize } from '../config/database';
import { Role, User, Department, GrievanceCategory, GrievanceStatus, SLAConfiguration } from '../models';
import { logger } from '../utils/logger';

const DEFAULT_PASSWORD = 'Admin@123';

/** Upsert user and always reset password to known default for dev login. */
async function upsertUser(data: {
  email: string;
  fullName: string;
  mobile: string;
  roleId: number;
  departmentId?: number;
}) {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 12);
  const [user, created] = await User.findOrCreate({
    where: { Email: data.email },
    defaults: {
      RoleId: data.roleId,
      FullName: data.fullName,
      Email: data.email,
      Mobile: data.mobile,
      PasswordHash: passwordHash,
      IsEmailVerified: true,
      IsMobileVerified: true,
      DepartmentId: data.departmentId,
    },
  });

  if (!created) {
    await user.update({
      RoleId: data.roleId,
      FullName: data.fullName,
      Mobile: data.mobile,
      DepartmentId: data.departmentId,
      PasswordHash: passwordHash,
      IsEmailVerified: true,
      IsMobileVerified: true,
      IsActive: true,
    });
  }

  return user;
}

async function seed() {
  await connectDatabase();

  const roles = [
    { RoleName: 'CITIZEN', Description: 'Citizen user' },
    { RoleName: 'DEPARTMENT_OFFICER', Description: 'Department officer' },
    { RoleName: 'NODAL_OFFICER', Description: 'Nodal officer' },
    { RoleName: 'DISTRICT_ADMIN', Description: 'District Administrator' },
  ];

  for (const role of roles) {
    await Role.findOrCreate({ where: { RoleName: role.RoleName }, defaults: role });
  }

  const statuses = [
    { StatusName: 'Submitted', StatusCode: 'SUBMITTED', DisplayOrder: 1 },
    { StatusName: 'Under Review', StatusCode: 'UNDER_REVIEW', DisplayOrder: 2 },
    { StatusName: 'Assigned', StatusCode: 'ASSIGNED', DisplayOrder: 3 },
    { StatusName: 'In Progress', StatusCode: 'IN_PROGRESS', DisplayOrder: 4 },
    { StatusName: 'Additional Info Required', StatusCode: 'INFO_REQUIRED', DisplayOrder: 5 },
    { StatusName: 'Action Taken', StatusCode: 'ACTION_TAKEN', DisplayOrder: 6 },
    { StatusName: 'Resolved', StatusCode: 'RESOLVED', DisplayOrder: 7 },
    { StatusName: 'Reopened', StatusCode: 'REOPENED', DisplayOrder: 8 },
    { StatusName: 'Closed', StatusCode: 'CLOSED', DisplayOrder: 9 },
    { StatusName: 'Escalated', StatusCode: 'ESCALATED', DisplayOrder: 10 },
  ];

  for (const status of statuses) {
    await GrievanceStatus.findOrCreate({ where: { StatusCode: status.StatusCode }, defaults: status });
  }

  const categories = [
    'Revenue', 'Land Records', 'Agriculture', 'Health', 'Education',
    'Electricity', 'Water Supply', 'Roads', 'Panchayat', 'Municipal Services',
    'Social Welfare', 'Police', 'Transport', 'Tourism', 'Other',
  ];

  for (const name of categories) {
    await GrievanceCategory.findOrCreate({ where: { CategoryName: name }, defaults: { CategoryName: name } });
  }

  const departments = [
    { DepartmentName: 'Revenue Department', DepartmentCode: 'REV' },
    { DepartmentName: 'Land Records', DepartmentCode: 'LAND' },
    { DepartmentName: 'Agriculture Department', DepartmentCode: 'AGR' },
    { DepartmentName: 'Health Department', DepartmentCode: 'HLT' },
    { DepartmentName: 'Education Department', DepartmentCode: 'EDU' },
    { DepartmentName: 'Electricity Board', DepartmentCode: 'ELEC' },
    { DepartmentName: 'Water Resources', DepartmentCode: 'WATER' },
    { DepartmentName: 'Public Works', DepartmentCode: 'PWD' },
    { DepartmentName: 'Panchayat Raj', DepartmentCode: 'PNCH' },
    { DepartmentName: 'Municipal Corporation', DepartmentCode: 'MUNI' },
    { DepartmentName: 'Social Welfare', DepartmentCode: 'SW' },
    { DepartmentName: 'Police Department', DepartmentCode: 'POL' },
    { DepartmentName: 'Transport Department', DepartmentCode: 'TRANS' },
    { DepartmentName: 'Tourism Department', DepartmentCode: 'TOUR' },
    { DepartmentName: 'General Administration', DepartmentCode: 'GA' },
  ];

  for (const dept of departments) {
    await Department.findOrCreate({ where: { DepartmentCode: dept.DepartmentCode }, defaults: dept });
  }

  await SLAConfiguration.findOrCreate({
    where: { SLAConfigId: 1 },
    defaults: { ReminderDays: 3, EscalationNodalDays: 7, EscalationAdminDays: 15, ResolutionDays: 30 },
  });

  const adminRole = await Role.findOne({ where: { RoleName: 'DISTRICT_ADMIN' } });
  const citizenRole = await Role.findOne({ where: { RoleName: 'CITIZEN' } });
  const nodalRole = await Role.findOne({ where: { RoleName: 'NODAL_OFFICER' } });
  const officerRole = await Role.findOne({ where: { RoleName: 'DEPARTMENT_OFFICER' } });
  const allDepartments = await Department.findAll({ where: { IsActive: true }, order: [['DepartmentCode', 'ASC']] });

  if (adminRole) {
    await upsertUser({ email: 'admin@dgp.gov.in', fullName: 'District Administrator', mobile: '9876543210', roleId: adminRole.RoleId });
  }
  if (nodalRole) {
    await upsertUser({ email: 'nodal@dgp.gov.in', fullName: 'Nodal Officer', mobile: '9876543211', roleId: nodalRole.RoleId });
  }
  if (officerRole) {
    for (const dept of allDepartments) {
      const code = dept.DepartmentCode.toLowerCase();
      await upsertUser({
        email: `${code}@dgp.gov.in`,
        fullName: `${dept.DepartmentName} Officer`,
        mobile: `9876543${String(dept.DepartmentId).padStart(3, '0')}`,
        roleId: officerRole.RoleId,
        departmentId: dept.DepartmentId,
      });
      // Legacy alias for revenue officer
      if (dept.DepartmentCode === 'REV') {
        await upsertUser({
          email: 'revenue@dgp.gov.in',
          fullName: 'Revenue Officer',
          mobile: '9876543212',
          roleId: officerRole.RoleId,
          departmentId: dept.DepartmentId,
        });
      }
    }
  }
  if (citizenRole) {
    // Match SQL seed email (rajesh@example.com) and also support citizen@example.com alias
    await upsertUser({ email: 'rajesh@example.com', fullName: 'Rajesh Kumar', mobile: '9876543213', roleId: citizenRole.RoleId });
    await upsertUser({ email: 'citizen@example.com', fullName: 'Citizen User', mobile: '9876543214', roleId: citizenRole.RoleId });
  }

  await sequelize.close();
  logger.info(`Seed completed. Default password for all users: ${DEFAULT_PASSWORD}`);
  process.exit(0);
}

seed().catch((err) => {
  logger.error('Seed failed', { err });
  process.exit(1);
});
