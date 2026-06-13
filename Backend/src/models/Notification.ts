import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface NotificationAttributes {
  NotificationId: number;
  UserId: number;
  GrievanceId?: number;
  Title: string;
  Message: string;
  Type: string;
  Channel: string;
  IsRead: boolean;
  SentAt: Date;
}

interface NotificationCreationAttributes extends Optional<NotificationAttributes, 'NotificationId' | 'Channel' | 'IsRead' | 'SentAt'> {}

export class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  declare NotificationId: number;
  declare UserId: number;
  declare GrievanceId?: number;
  declare Title: string;
  declare Message: string;
  declare Type: string;
  declare Channel: string;
  declare IsRead: boolean;
  declare SentAt: Date;
}

Notification.init(
  {
    NotificationId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    UserId: { type: DataTypes.INTEGER, allowNull: false },
    GrievanceId: { type: DataTypes.INTEGER, allowNull: true },
    Title: { type: DataTypes.STRING(200), allowNull: false },
    Message: { type: DataTypes.TEXT, allowNull: false },
    Type: { type: DataTypes.STRING(50), allowNull: false },
    Channel: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'IN_APP' },
    IsRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    SentAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { sequelize, tableName: 'Notifications', timestamps: false, updatedAt: false }
);
