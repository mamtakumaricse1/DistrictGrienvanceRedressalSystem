import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface SLAConfigurationAttributes {
  SLAConfigId: number;
  CategoryId?: number;
  DepartmentId?: number;
  ReminderDays: number;
  EscalationNodalDays: number;
  EscalationAdminDays: number;
  ResolutionDays: number;
  IsActive: boolean;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}

interface SLAConfigurationCreationAttributes extends Optional<SLAConfigurationAttributes, 'SLAConfigId' | 'ReminderDays' | 'EscalationNodalDays' | 'EscalationAdminDays' | 'ResolutionDays' | 'IsActive'> {}

export class SLAConfiguration extends Model<SLAConfigurationAttributes, SLAConfigurationCreationAttributes> implements SLAConfigurationAttributes {
  declare SLAConfigId: number;
  declare CategoryId?: number;
  declare DepartmentId?: number;
  declare ReminderDays: number;
  declare EscalationNodalDays: number;
  declare EscalationAdminDays: number;
  declare ResolutionDays: number;
  declare IsActive: boolean;
  declare readonly CreatedAt: Date;
  declare readonly UpdatedAt: Date;
}

SLAConfiguration.init(
  {
    SLAConfigId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    CategoryId: { type: DataTypes.INTEGER, allowNull: true },
    DepartmentId: { type: DataTypes.INTEGER, allowNull: true },
    ReminderDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 3 },
    EscalationNodalDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 7 },
    EscalationAdminDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 15 },
    ResolutionDays: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
    IsActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'SLAConfiguration', timestamps: true }
);
