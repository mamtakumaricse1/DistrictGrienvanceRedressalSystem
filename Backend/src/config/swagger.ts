import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './index';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Tirap District Grievance Redressal Portal API',
      version: '1.0.0',
      description: 'REST API for Tirap District Grievance Redressal Portal - Citizen grievance management system',
      contact: { name: 'DGP Support', email: 'support@dgp.gov.in' },
    },
    servers: [
      { url: `http://localhost:${config.port}/api/v1`, description: 'Development server' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        Grievance: {
          type: 'object',
          properties: {
            GrievanceId: { type: 'integer' },
            GrievanceNumber: { type: 'string', example: 'DGP-202606-000001' },
            Subject: { type: 'string' },
            Description: { type: 'string' },
            StatusId: { type: 'integer' },
            CategoryId: { type: 'integer' },
          },
        },
        User: {
          type: 'object',
          properties: {
            UserId: { type: 'integer' },
            FullName: { type: 'string' },
            Email: { type: 'string' },
            Mobile: { type: 'string' },
            Role: { type: 'string', enum: ['CITIZEN', 'DEPARTMENT_OFFICER', 'NODAL_OFFICER', 'DISTRICT_ADMIN'] },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Grievances', description: 'Grievance management' },
      { name: 'Dashboard', description: 'Dashboard analytics' },
      { name: 'Admin', description: 'Administration' },
      { name: 'Reports', description: 'Report generation' },
      { name: 'Notifications', description: 'Notification management' },
    ],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
