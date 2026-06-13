import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface FeedbackAttributes {
  FeedbackId: number;
  GrievanceId: number;
  CitizenId: number;
  Rating: number;
  Comments?: string;
  IsSatisfied: boolean;
  SubmittedAt: Date;
}

interface FeedbackCreationAttributes extends Optional<FeedbackAttributes, 'FeedbackId' | 'SubmittedAt'> {}

export class Feedback extends Model<FeedbackAttributes, FeedbackCreationAttributes> implements FeedbackAttributes {
  declare FeedbackId: number;
  declare GrievanceId: number;
  declare CitizenId: number;
  declare Rating: number;
  declare Comments?: string;
  declare IsSatisfied: boolean;
  declare SubmittedAt: Date;
}

Feedback.init(
  {
    FeedbackId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    GrievanceId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    CitizenId: { type: DataTypes.INTEGER, allowNull: false },
    Rating: { type: DataTypes.INTEGER, allowNull: false },
    Comments: { type: DataTypes.TEXT, allowNull: true },
    IsSatisfied: { type: DataTypes.BOOLEAN, allowNull: false },
    SubmittedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'Feedback', timestamps: false, updatedAt: false }
);
