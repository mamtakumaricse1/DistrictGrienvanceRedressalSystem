import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface DepartmentAttributes {
  DepartmentId: number;
  DepartmentName: string;
  DepartmentCode: string;
  Description?: string;
  HeadOfficerId?: number;
  IsActive: boolean;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}

interface DepartmentCreationAttributes extends Optional<DepartmentAttributes, 'DepartmentId' | 'IsActive'> {}

export class Department extends Model<DepartmentAttributes, DepartmentCreationAttributes> implements DepartmentAttributes {
  declare DepartmentId: number;
  declare DepartmentName: string;
  declare DepartmentCode: string;
  declare Description?: string;
  declare HeadOfficerId?: number;
  declare IsActive: boolean;
  declare readonly CreatedAt: Date;
  declare readonly UpdatedAt: Date;
}

Department.init(
  {
    DepartmentId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    DepartmentName: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    DepartmentCode: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    Description: { type: DataTypes.STRING(500), allowNull: true },
    HeadOfficerId: { type: DataTypes.INTEGER, allowNull: true },
    IsActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'Departments', timestamps: true }
);
