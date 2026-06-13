import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface EscalationAttributes {
  EscalationId: number;
  GrievanceId: number;
  EscalationLevel: number;
  EscalatedTo: number;
  Reason: string;
  EscalatedAt: Date;
  ResolvedAt?: Date;
}

interface EscalationCreationAttributes extends Optional<EscalationAttributes, 'EscalationId' | 'EscalatedAt'> {}

export class Escalation extends Model<EscalationAttributes, EscalationCreationAttributes> implements EscalationAttributes {
  declare EscalationId: number;
  declare GrievanceId: number;
  declare EscalationLevel: number;
  declare EscalatedTo: number;
  declare Reason: string;
  declare EscalatedAt: Date;
  declare ResolvedAt?: Date;
}

Escalation.init(
  {
    EscalationId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    GrievanceId: { type: DataTypes.INTEGER, allowNull: false },
    EscalationLevel: { type: DataTypes.INTEGER, allowNull: false },
    EscalatedTo: { type: DataTypes.INTEGER, allowNull: false },
    Reason: { type: DataTypes.STRING(500), allowNull: false },
    EscalatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    ResolvedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'Escalations', timestamps: false, updatedAt: false }
);
