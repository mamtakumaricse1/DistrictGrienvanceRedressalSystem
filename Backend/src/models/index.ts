import { sequelize } from '../config/database';
import { Role } from './Role';
import { Department } from './Department';
import { User } from './User';
import { GrievanceCategory } from './GrievanceCategory';
import { GrievanceStatus } from './GrievanceStatus';
import { SLAConfiguration } from './SLAConfiguration';
import { Grievance } from './Grievance';
import { GrievanceComment } from './GrievanceComment';
import { GrievanceAttachment } from './GrievanceAttachment';
import { Notification } from './Notification';
import { Escalation } from './Escalation';
import { Feedback } from './Feedback';
import { AuditLog } from './AuditLog';
import { OtpVerification } from './OtpVerification';

// Role associations
Role.hasMany(User, { foreignKey: 'RoleId', as: 'users' });
User.belongsTo(Role, { foreignKey: 'RoleId', as: 'role' });

// Department associations
Department.hasMany(User, { foreignKey: 'DepartmentId', as: 'officers' });
User.belongsTo(Department, { foreignKey: 'DepartmentId', as: 'department' });
Department.belongsTo(User, { foreignKey: 'HeadOfficerId', as: 'headOfficer' });

// Grievance associations
User.hasMany(Grievance, { foreignKey: 'CitizenId', as: 'grievances' });
Grievance.belongsTo(User, { foreignKey: 'CitizenId', as: 'citizen' });
Grievance.belongsTo(User, { foreignKey: 'AssignedOfficerId', as: 'assignedOfficer' });
Grievance.belongsTo(User, { foreignKey: 'NodalOfficerId', as: 'nodalOfficer' });
Grievance.belongsTo(Department, { foreignKey: 'DepartmentId', as: 'department' });
Grievance.belongsTo(GrievanceCategory, { foreignKey: 'CategoryId', as: 'category' });
Grievance.belongsTo(GrievanceStatus, { foreignKey: 'StatusId', as: 'status' });

Grievance.hasMany(GrievanceComment, { foreignKey: 'GrievanceId', as: 'comments' });
GrievanceComment.belongsTo(Grievance, { foreignKey: 'GrievanceId', as: 'grievance' });
GrievanceComment.belongsTo(User, { foreignKey: 'UserId', as: 'user' });

Grievance.hasMany(GrievanceAttachment, { foreignKey: 'GrievanceId', as: 'attachments' });
GrievanceAttachment.belongsTo(Grievance, { foreignKey: 'GrievanceId', as: 'grievance' });
GrievanceAttachment.belongsTo(User, { foreignKey: 'UploadedBy', as: 'uploader' });

Grievance.hasMany(Notification, { foreignKey: 'GrievanceId', as: 'notifications' });
Notification.belongsTo(Grievance, { foreignKey: 'GrievanceId', as: 'grievance' });
Notification.belongsTo(User, { foreignKey: 'UserId', as: 'user' });

Grievance.hasMany(Escalation, { foreignKey: 'GrievanceId', as: 'escalations' });
Escalation.belongsTo(Grievance, { foreignKey: 'GrievanceId', as: 'grievance' });
Escalation.belongsTo(User, { foreignKey: 'EscalatedTo', as: 'escalatedToUser' });

Grievance.hasOne(Feedback, { foreignKey: 'GrievanceId', as: 'feedback' });
Feedback.belongsTo(Grievance, { foreignKey: 'GrievanceId', as: 'grievance' });
Feedback.belongsTo(User, { foreignKey: 'CitizenId', as: 'citizen' });

AuditLog.belongsTo(User, { foreignKey: 'UserId', as: 'user' });
OtpVerification.belongsTo(User, { foreignKey: 'UserId', as: 'user' });

SLAConfiguration.belongsTo(GrievanceCategory, { foreignKey: 'CategoryId', as: 'category' });
SLAConfiguration.belongsTo(Department, { foreignKey: 'DepartmentId', as: 'department' });

export {
  sequelize,
  Role,
  Department,
  User,
  GrievanceCategory,
  GrievanceStatus,
  SLAConfiguration,
  Grievance,
  GrievanceComment,
  GrievanceAttachment,
  Notification,
  Escalation,
  Feedback,
  AuditLog,
  OtpVerification,
};
