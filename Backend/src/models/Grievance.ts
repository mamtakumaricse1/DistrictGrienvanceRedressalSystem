import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface GrievanceAttributes {
  GrievanceId: number;
  GrievanceNumber: string;
  CitizenId: number;
  CategoryId: number;
  DepartmentId?: number;
  AssignedOfficerId?: number;
  NodalOfficerId?: number;
  StatusId: number;
  Subject: string;
  Description: string;
  Location?: string;
  Priority: string;
  SubmittedAt: Date;
  AssignedAt?: Date;
  ResolvedAt?: Date;
  ClosedAt?: Date;
  DueDate?: Date;
  IsEscalated: boolean;
  EscalationLevel: number;
  ReopenCount: number;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}

interface GrievanceCreationAttributes extends Optional<GrievanceAttributes, 'GrievanceId' | 'Priority' | 'SubmittedAt' | 'IsEscalated' | 'EscalationLevel' | 'ReopenCount'> {}

export class Grievance extends Model<GrievanceAttributes, GrievanceCreationAttributes> implements GrievanceAttributes {
  declare GrievanceId: number;
  declare GrievanceNumber: string;
  declare CitizenId: number;
  declare CategoryId: number;
  declare DepartmentId?: number;
  declare AssignedOfficerId?: number;
  declare NodalOfficerId?: number;
  declare StatusId: number;
  declare Subject: string;
  declare Description: string;
  declare Location?: string;
  declare Priority: string;
  declare SubmittedAt: Date;
  declare AssignedAt?: Date;
  declare ResolvedAt?: Date;
  declare ClosedAt?: Date;
  declare DueDate?: Date;
  declare IsEscalated: boolean;
  declare EscalationLevel: number;
  declare ReopenCount: number;
  declare readonly CreatedAt: Date;
  declare readonly UpdatedAt: Date;
}

Grievance.init(
  {
    GrievanceId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    GrievanceNumber: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    CitizenId: { type: DataTypes.INTEGER, allowNull: false },
    CategoryId: { type: DataTypes.INTEGER, allowNull: false },
    DepartmentId: { type: DataTypes.INTEGER, allowNull: true },
    AssignedOfficerId: { type: DataTypes.INTEGER, allowNull: true },
    NodalOfficerId: { type: DataTypes.INTEGER, allowNull: true },
    StatusId: { type: DataTypes.INTEGER, allowNull: false },
    Subject: { type: DataTypes.STRING(255), allowNull: false },
    Description: { type: DataTypes.TEXT, allowNull: false },
    Location: { type: DataTypes.STRING(255), allowNull: true },
    Priority: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'NORMAL' },
    SubmittedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    AssignedAt: { type: DataTypes.DATE, allowNull: true },
    ResolvedAt: { type: DataTypes.DATE, allowNull: true },
    ClosedAt: { type: DataTypes.DATE, allowNull: true },
    DueDate: { type: DataTypes.DATE, allowNull: true },
    IsEscalated: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    EscalationLevel: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    ReopenCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { sequelize, tableName: 'Grievances', timestamps: true }
);
