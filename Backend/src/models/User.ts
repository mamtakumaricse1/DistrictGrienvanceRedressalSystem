import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface UserAttributes {
  UserId: number;
  RoleId: number;
  DepartmentId?: number;
  FullName: string;
  Email: string;
  Mobile: string;
  PasswordHash: string;
  IsEmailVerified: boolean;
  IsMobileVerified: boolean;
  IsActive: boolean;
  LastLoginAt?: Date;
  RefreshToken?: string;
  RefreshTokenExpiry?: Date;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'UserId' | 'IsEmailVerified' | 'IsMobileVerified' | 'IsActive'> {}

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare UserId: number;
  declare RoleId: number;
  declare DepartmentId?: number;
  declare FullName: string;
  declare Email: string;
  declare Mobile: string;
  declare PasswordHash: string;
  declare IsEmailVerified: boolean;
  declare IsMobileVerified: boolean;
  declare IsActive: boolean;
  declare LastLoginAt?: Date;
  declare RefreshToken?: string;
  declare RefreshTokenExpiry?: Date;
  declare readonly CreatedAt: Date;
  declare readonly UpdatedAt: Date;
}

User.init(
  {
    UserId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    RoleId: { type: DataTypes.INTEGER, allowNull: false },
    DepartmentId: { type: DataTypes.INTEGER, allowNull: true },
    FullName: { type: DataTypes.STRING(150), allowNull: false },
    Email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    Mobile: { type: DataTypes.STRING(15), allowNull: false, unique: true },
    PasswordHash: { type: DataTypes.STRING(255), allowNull: false },
    IsEmailVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    IsMobileVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    IsActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    LastLoginAt: { type: DataTypes.DATE, allowNull: true },
    RefreshToken: { type: DataTypes.STRING(500), allowNull: true },
    RefreshTokenExpiry: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, tableName: 'Users', timestamps: true }
);
