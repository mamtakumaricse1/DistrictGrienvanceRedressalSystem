import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface GrievanceAttachmentAttributes {
  AttachmentId: number;
  GrievanceId: number;
  UploadedBy: number;
  FileName: string;
  OriginalName: string;
  FilePath: string;
  FileSize: number;
  MimeType: string;
  AttachmentType: string;
  CreatedAt?: Date;
}

interface GrievanceAttachmentCreationAttributes extends Optional<GrievanceAttachmentAttributes, 'AttachmentId' | 'AttachmentType'> {}

export class GrievanceAttachment extends Model<GrievanceAttachmentAttributes, GrievanceAttachmentCreationAttributes> implements GrievanceAttachmentAttributes {
  declare AttachmentId: number;
  declare GrievanceId: number;
  declare UploadedBy: number;
  declare FileName: string;
  declare OriginalName: string;
  declare FilePath: string;
  declare FileSize: number;
  declare MimeType: string;
  declare AttachmentType: string;
  declare readonly CreatedAt: Date;
}

GrievanceAttachment.init(
  {
    AttachmentId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    GrievanceId: { type: DataTypes.INTEGER, allowNull: false },
    UploadedBy: { type: DataTypes.INTEGER, allowNull: false },
    FileName: { type: DataTypes.STRING(255), allowNull: false },
    OriginalName: { type: DataTypes.STRING(255), allowNull: false },
    FilePath: { type: DataTypes.STRING(500), allowNull: false },
    FileSize: { type: DataTypes.BIGINT, allowNull: false },
    MimeType: { type: DataTypes.STRING(100), allowNull: false },
    AttachmentType: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'SUPPORTING' },
    CreatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'GrievanceAttachments', timestamps: false, updatedAt: false }
);
