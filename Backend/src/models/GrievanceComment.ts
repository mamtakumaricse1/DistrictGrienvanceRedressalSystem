import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface GrievanceCommentAttributes {
  CommentId: number;
  GrievanceId: number;
  UserId: number;
  Comment: string;
  IsInternal: boolean;
  CreatedAt?: Date;
}

interface GrievanceCommentCreationAttributes extends Optional<GrievanceCommentAttributes, 'CommentId' | 'IsInternal'> {}

export class GrievanceComment extends Model<GrievanceCommentAttributes, GrievanceCommentCreationAttributes> implements GrievanceCommentAttributes {
  declare CommentId: number;
  declare GrievanceId: number;
  declare UserId: number;
  declare Comment: string;
  declare IsInternal: boolean;
  declare readonly CreatedAt: Date;
}

GrievanceComment.init(
  {
    CommentId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    GrievanceId: { type: DataTypes.INTEGER, allowNull: false },
    UserId: { type: DataTypes.INTEGER, allowNull: false },
    Comment: { type: DataTypes.TEXT, allowNull: false },
    IsInternal: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    CreatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'GrievanceComments', timestamps: false, updatedAt: false }
);
