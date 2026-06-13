import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface OtpVerificationAttributes {
  OtpId: number;
  UserId?: number;
  Mobile?: string;
  Email?: string;
  OtpCode: string;
  Purpose: string;
  ExpiresAt: Date;
  IsUsed: boolean;
  CreatedAt?: Date;
}

interface OtpVerificationCreationAttributes extends Optional<OtpVerificationAttributes, 'OtpId' | 'IsUsed'> {}

export class OtpVerification extends Model<OtpVerificationAttributes, OtpVerificationCreationAttributes> implements OtpVerificationAttributes {
  declare OtpId: number;
  declare UserId?: number;
  declare Mobile?: string;
  declare Email?: string;
  declare OtpCode: string;
  declare Purpose: string;
  declare ExpiresAt: Date;
  declare IsUsed: boolean;
  declare readonly CreatedAt: Date;
}

OtpVerification.init(
  {
    OtpId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    UserId: { type: DataTypes.INTEGER, allowNull: true },
    Mobile: { type: DataTypes.STRING(15), allowNull: true },
    Email: { type: DataTypes.STRING(150), allowNull: true },
    OtpCode: { type: DataTypes.STRING(10), allowNull: false },
    Purpose: { type: DataTypes.STRING(50), allowNull: false },
    ExpiresAt: { type: DataTypes.DATE, allowNull: false },
    IsUsed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    CreatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'OtpVerifications', timestamps: false, updatedAt: false }
);
