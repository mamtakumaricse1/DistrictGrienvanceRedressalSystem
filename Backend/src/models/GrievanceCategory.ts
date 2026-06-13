import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface GrievanceCategoryAttributes {
  CategoryId: number;
  CategoryName: string;
  Description?: string;
  IsActive: boolean;
  CreatedAt?: Date;
  UpdatedAt?: Date;
}

interface GrievanceCategoryCreationAttributes extends Optional<GrievanceCategoryAttributes, 'CategoryId' | 'IsActive'> {}

export class GrievanceCategory extends Model<GrievanceCategoryAttributes, GrievanceCategoryCreationAttributes> implements GrievanceCategoryAttributes {
  declare CategoryId: number;
  declare CategoryName: string;
  declare Description?: string;
  declare IsActive: boolean;
  declare readonly CreatedAt: Date;
  declare readonly UpdatedAt: Date;
}

GrievanceCategory.init(
  {
    CategoryId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    CategoryName: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    Description: { type: DataTypes.STRING(500), allowNull: true },
    IsActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'GrievanceCategories', timestamps: true }
);
