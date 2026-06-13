import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface GrievanceStatusAttributes {
  StatusId: number;
  StatusName: string;
  StatusCode: string;
  Description?: string;
  DisplayOrder: number;
  IsActive: boolean;
}

interface GrievanceStatusCreationAttributes extends Optional<GrievanceStatusAttributes, 'StatusId' | 'DisplayOrder' | 'IsActive'> {}

export class GrievanceStatus extends Model<GrievanceStatusAttributes, GrievanceStatusCreationAttributes> implements GrievanceStatusAttributes {
  declare StatusId: number;
  declare StatusName: string;
  declare StatusCode: string;
  declare Description?: string;
  declare DisplayOrder: number;
  declare IsActive: boolean;
}

GrievanceStatus.init(
  {
    StatusId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    StatusName: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    StatusCode: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    Description: { type: DataTypes.STRING(255), allowNull: true },
    DisplayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    IsActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'GrievanceStatus', timestamps: false }
);
