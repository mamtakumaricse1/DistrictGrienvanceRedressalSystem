# District Grievance Redressal Portal (DGP)

A citizen-centric grievance management system for District Administration built with React, Node.js, and Microsoft SQL Server.

> **Full documentation:** See [DOCUMENTATION.md](./DOCUMENTATION.md) for functional overview, technical architecture, security, scalability, and detailed API reference.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Material UI, Redux Toolkit, React Hook Form, Yup |
| Backend | Node.js, Express.js, TypeScript, Sequelize ORM |
| Database | Microsoft SQL Server |
| Auth | JWT + Refresh Tokens, bcrypt |
| Logging | Winston |
| API Docs | Swagger/OpenAPI |
| Deployment | Docker, Docker Compose |

## Project Structure

```
GrievanceP/
├── backend/                 # Express.js REST API
│   ├── src/
│   │   ├── config/          # App, DB, Swagger config
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, upload, audit, error handling
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── jobs/            # Escalation scheduler
│   │   └── scripts/         # Seed script
│   └── Dockerfile
├── frontend/                # React SPA
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route pages
│   │   ├── services/        # API clients
│   │   ├── store/           # Redux slices
│   │   └── types/           # TypeScript interfaces
│   └── Dockerfile
├── database/                # MSSQL schema scripts
│   ├── 01_schema.sql
│   ├── 02_stored_procedures.sql
│   ├── 03_views.sql
│   └── 04_seed_data.sql
└── docker-compose.yml
```

## User Roles

- **Citizen** — Register, submit grievances, track status, provide feedback
- **Department Officer** — Process assigned grievances, update status
- **Nodal Officer** — Assign grievances, escalate, monitor pending cases
- **District Administrator** — Full system access, user/department management, SLA config

## Grievance Workflow

```
Submitted → Under Review → Assigned → In Progress → Action Taken → Resolved → Feedback → Closed
```

**Escalation Rules:** 3 days (Reminder) → 7 days (Nodal Officer) → 15 days (District Administrator)

## Grievance Number Format

`DGP-YYYYMM-000001` (e.g., `DGP-202606-000123`)

## Quick Start (Development)

### Prerequisites

- Node.js 20+
- Microsoft SQL Server 2019+ (or Docker)
- npm

### 1. Database Setup

Run SQL scripts in order against your MSSQL instance:

```bash
sqlcmd -S localhost -U sa -P "YourPassword" -i database/01_schema.sql
sqlcmd -S localhost -U sa -P "YourPassword" -i database/02_stored_procedures.sql
sqlcmd -S localhost -U sa -P "YourPassword" -i database/03_views.sql
sqlcmd -S localhost -U sa -P "YourPassword" -i database/04_seed_data.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
npm run dev
```

API runs at `http://localhost:5000`
Swagger docs at `http://localhost:5000/api-docs`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

## Docker Deployment

```bash
docker-compose up -d --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| Swagger | http://localhost:5000/api-docs |
| MSSQL | localhost:1433 |

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| District Admin | admin@dgp.gov.in | Admin@123 |
| Nodal Officer | nodal@dgp.gov.in | Admin@123 |
| Dept Officer | revenue@dgp.gov.in | Admin@123 |
| Citizen | rajesh@example.com | Admin@123 |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Citizen registration |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/verify-otp` | OTP verification |
| POST | `/api/v1/grievances` | Submit grievance |
| GET | `/api/v1/grievances/search` | Search grievances |
| GET | `/api/v1/grievances/track/:number` | Track by reference |
| PUT | `/api/v1/grievances/:id/assign` | Assign to department |
| PUT | `/api/v1/grievances/:id/status` | Update status |
| GET | `/api/v1/dashboard/kpis` | Dashboard KPIs |
| GET | `/api/v1/dashboard/charts` | Dashboard charts |
| GET | `/api/v1/reports/:type/pdf` | Download PDF report |
| GET | `/api/v1/admin/users` | User management |

## Production Deployment Guide

### 1. Environment Variables

Set strong secrets in production:

```env
JWT_SECRET=<256-bit-random-string>
JWT_REFRESH_SECRET=<256-bit-random-string>
DB_PASSWORD=<strong-password>
MSSQL_SA_PASSWORD=<strong-password>
```

### 2. SSL/TLS

Place a reverse proxy (Nginx/Traefik) in front with SSL certificates.

### 3. Database

- Use dedicated MSSQL instance with regular backups
- Run schema scripts during initial deployment
- Enable TDE (Transparent Data Encryption) for sensitive data

### 4. File Storage

Configure `UPLOAD_PATH` to a persistent volume. For scale, migrate to S3/Azure Blob.

### 5. Email/SMS

Configure SMTP and SMS API credentials in `.env` for production notifications.

### 6. Monitoring

- Winston logs are written to `backend/logs/`
- Health check: `GET /health`
- Set up log aggregation (ELK, Datadog, etc.)

### 7. Security Checklist

- [ ] Change all default passwords
- [ ] Enable HTTPS
- [ ] Configure firewall rules
- [ ] Set restrictive CORS origin
- [ ] Review rate limiting settings
- [ ] Enable MSSQL encryption
- [ ] Regular security audits via AuditLogs table

## License

Government of India — District Administration Use
