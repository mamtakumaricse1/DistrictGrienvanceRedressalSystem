import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface AuditLogAttributes {
  AuditLogId: number;
  UserId?: number;
  Action: string;
  EntityType: string;
  EntityId?: number;
  OldValues?: string;
  NewValues?: string;
  IpAddress?: string;
  UserAgent?: string;
  CreatedAt?: Date;
}

interface AuditLogCreationAttributes extends Optional<AuditLogAttributes, 'AuditLogId'> {}

export class AuditLog extends Model<AuditLogAttributes, AuditLogCreationAttributes> implements AuditLogAttributes {
  declare AuditLogId: number;
  declare UserId?: number;
  declare Action: string;
  declare EntityType: string;
  declare EntityId?: number;
  declare OldValues?: string;
  declare NewValues?: string;
  declare IpAddress?: string;
  declare UserAgent?: string;
  declare readonly CreatedAt: Date;
}

AuditLog.init(
  {
    AuditLogId: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
    UserId: { type: DataTypes.INTEGER, allowNull: true },
    Action: { type: DataTypes.STRING(100), allowNull: false },
    EntityType: { type: DataTypes.STRING(50), allowNull: false },
    EntityId: { type: DataTypes.INTEGER, allowNull: true },
    OldValues: { type: DataTypes.TEXT, allowNull: true },
    NewValues: { type: DataTypes.TEXT, allowNull: true },
    IpAddress: { type: DataTypes.STRING(45), allowNull: true },
    UserAgent: { type: DataTypes.STRING(500), allowNull: true },
    CreatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'AuditLogs', timestamps: false, updatedAt: false }
);
