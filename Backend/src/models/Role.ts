import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface RoleAttributes {
  RoleId: number;
  RoleName: string;
  Description?: string;
  IsActive: boolean;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}

interface RoleCreationAttributes extends Optional<RoleAttributes, 'RoleId' | 'IsActive'> {}

export class Role extends Model<RoleAttributes, RoleCreationAttributes> implements RoleAttributes {
  declare RoleId: number;
  declare RoleName: string;
  declare Description?: string;
  declare IsActive: boolean;
  declare readonly CreatedAt: Date;
  declare readonly UpdatedAt: Date;
}

Role.init(
  {
    RoleId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    RoleName: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    Description: { type: DataTypes.STRING(255), allowNull: true },
    IsActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'Roles', timestamps: true }
);
