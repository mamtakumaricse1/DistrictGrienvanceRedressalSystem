# District Grievance Redressal Portal — Complete Documentation

**Version:** 1.0  
**Last Updated:** June 2026  
**Audience:** District Administration, Developers, System Administrators, Auditors

---

## Table of Contents

1. [Part I — Functional Overview (Broad Perspective)](#part-i--functional-overview-broad-perspective)
2. [Part II — Technical Architecture (Broad Explanation)](#part-ii--technical-architecture-broad-explanation)
3. [Part III — Detailed Technical Documentation](#part-iii--detailed-technical-documentation)
4. [Part IV — Security Architecture](#part-iv--security-architecture)
5. [Part V — Scalability & Performance](#part-v--scalability--performance)
6. [Part VI — UI/UX Design System](#part-vi--uiux-design-system)
7. [Part VII — Operations & Deployment](#part-vii--operations--deployment)

---

# Part I — Functional Overview (Broad Perspective)

## 1.1 What Is This System?

The **District Grievance Redressal Portal (DGP)** is a digital platform that allows citizens of a district to register complaints (grievances) against government services online, and enables government officials to receive, process, escalate, and resolve those complaints through a structured workflow.

It replaces manual complaint registers, phone calls, and walk-in visits with a **transparent, trackable, time-bound** process aligned with public service delivery standards.

## 1.2 Who Uses It?

| Role | Who They Are | What They Do |
|------|-------------|--------------|
| **Citizen** | Any resident of the district | Register, submit grievances, upload proof, track status, give feedback |
| **Department Officer** | Official in Revenue, Health, PWD, etc. | Investigate assigned cases, update status, request more info |
| **Nodal Officer** | District-level coordinator | Review new grievances, assign to departments, escalate delays |
| **District Administrator** | DC Office / IT admin | Manage users, departments, categories, SLA rules, view analytics |

## 1.3 Core Business Process

```
Citizen registers → Submits grievance (DGP-YYYYMM-000001)
        ↓
Nodal Officer reviews → Assigns to Department + Officer
        ↓
Department Officer investigates → Updates status → Takes action
        ↓
Resolved → Citizen receives notification
        ↓
Citizen gives feedback → Satisfied? Close : Reopen
```

### Escalation Timeline (Automatic)

| Days Pending | Action |
|-------------|--------|
| 3 days | Reminder sent to citizen and officer |
| 7 days | Escalated to Nodal Officer |
| 15 days | Escalated to District Administrator (DC Office) |

## 1.4 Key Features by Stakeholder

### Citizens Can:
- Self-register with mobile + email + OTP verification
- Submit grievances across 15+ categories (Revenue, Health, Roads, etc.)
- Attach supporting documents (PDF, JPG, PNG)
- Track grievance by reference number without logging in
- View history of all their complaints
- Reopen if unsatisfied with resolution
- Download acknowledgement receipt
- Receive SMS, email, and in-app notifications

### Officers Can:
- View dashboard with assigned/pending/resolved/escalated counts
- Search and filter grievances by ID, name, department, status, date
- Add remarks (internal or public)
- Change grievance status through workflow stages
- Upload action-taken reports
- Generate PDF and Excel reports

### Administrators Can:
- Create and manage departments, officers, and citizens
- Add new grievance categories dynamically
- Configure SLA rules (reminder/escalation/resolution days)
- View district-wide KPIs and analytics
- Audit all system actions
- Generate district-level reports

## 1.5 Grievance Reference Format

Every grievance receives a unique ID:

```
DGP-202606-000123
 │     │      └── Sequential number (resets monthly)
 │     └───────── Year + Month
 └─────────────── Portal prefix
```

## 1.6 Notification Events

| Event | Channels |
|-------|----------|
| Grievance Submitted | SMS + Email + In-App |
| Assigned to Department | SMS + Email + In-App |
| Escalated | In-App (+ Email to officer) |
| Resolved | SMS + Email + In-App |
| Reopened | SMS + Email + In-App |
| Closed (after feedback) | SMS + Email + In-App |

---

# Part II — Technical Architecture (Broad Explanation)

## 2.1 High-Level System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        CITIZENS / OFFICERS                   │
│                     (Web Browser / Mobile)                   │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTPS
┌────────────────────────────▼────────────────────────────────┐
│                   FRONTEND (React SPA)                       │
│   React 18 + TypeScript + Material UI + Redux Toolkit        │
│   Hosted on Nginx (Docker) — Port 3000/5173                  │
└────────────────────────────┬────────────────────────────────┘
                             │ REST API (JSON)
┌────────────────────────────▼────────────────────────────────┐
│                   BACKEND (Node.js API)                      │
│   Express + TypeScript + Sequelize ORM + Winston             │
│   JWT Auth + RBAC + Rate Limiting + Validation               │
│   Port 5000                                                  │
└──────────┬─────────────────────────────┬────────────────────┘
           │                             │
┌──────────▼──────────┐       ┌──────────▼──────────┐
│  Microsoft SQL      │       │  Local File Storage  │
│  Server (MSSQL)     │       │  (Uploads / PDFs)    │
│  Stored Procs +     │       │  Configurable path   │
│  Views + Indexes    │       └─────────────────────┘
└─────────────────────┘
```

## 2.2 Technology Choices & Rationale

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | React + TypeScript | Component reusability, type safety, large ecosystem |
| UI | Material UI | Government-grade accessible components, responsive |
| State | Redux Toolkit | Predictable state for auth, grievances, dashboards |
| Forms | React Hook Form + Yup | Client-side validation with schema reuse pattern |
| Backend | Node.js + Express | Fast I/O, JavaScript full-stack, REST maturity |
| ORM | Sequelize | MSSQL support, migrations, model associations |
| Database | MSSQL | Enterprise-grade, stored procedures, views, ACID |
| Auth | JWT + Refresh Tokens | Stateless API, role claims in token payload |
| Logging | Winston | Structured logs, file rotation, production-ready |
| API Docs | Swagger/OpenAPI | Self-documenting REST API |
| Deploy | Docker Compose | One-command deployment for district IT teams |

## 2.3 Application Layers (Backend)

```
Request
  → Rate Limiter (global + per-endpoint)
  → Helmet (security headers)
  → CORS
  → Body Parser (size limited)
  → Route Matcher
  → authenticate() middleware (JWT verify)
  → authorize() middleware (role check)
  → validate() middleware (Yup schema)
  → auditLog() middleware (mutations only)
  → Controller (HTTP in/out)
  → Service (business logic)
  → Model / Stored Procedure (data)
  → Response
```

## 2.4 Application Layers (Frontend)

```
Browser
  → React Router (role-based routes)
  → ProtectedRoute (client-side guard — UI only)
  → Page Component
  → Redux Store (cached state)
  → API Service (Axios + auto token refresh)
  → Backend API
```

> **Important:** Frontend role guards are for UX only. All security is enforced on the backend.

## 2.5 Data Flow — Submit Grievance

1. Citizen fills form → Yup validates on client
2. `POST /api/v1/grievances` with JWT
3. Backend validates again with `submitGrievanceSchema`
4. `sp_GenerateGrievanceNumber` creates unique ID atomically
5. Grievance row inserted with SLA due date
6. Notification queued (async, non-blocking)
7. Response returned with `GrievanceNumber`
8. Citizen can upload attachments in separate requests

---

# Part III — Detailed Technical Documentation

## 3.1 Project Structure

```
GrievanceP/
├── Backend/
│   └── src/
│       ├── config/          # Environment, DB, Swagger
│       ├── controllers/     # HTTP handlers (thin)
│       ├── middleware/      # Auth, validate, security, audit, upload
│       ├── models/          # Sequelize ORM models (14 tables)
│       ├── routes/          # Express route definitions
│       ├── services/        # Business logic (thick)
│       ├── validators/      # Yup schemas (server-side)
│       ├── jobs/            # Escalation scheduler
│       ├── utils/           # Logger, sanitize, crypto, params
│       └── types/           # TypeScript enums and interfaces
├── Frontend/
│   └── src/
│       ├── components/      # Reusable UI (layout, common, charts)
│       ├── pages/           # Route-level pages
│       ├── services/        # Axios API clients
│       ├── store/           # Redux slices
│       ├── hooks/           # Typed dispatch/selectors
│       └── theme/           # MUI design tokens
├── database/
│   ├── 01_schema.sql        # Tables, indexes, FKs
│   ├── 02_stored_procedures.sql
│   ├── 03_views.sql         # Reporting views
│   ├── 04_seed_data.sql
│   └── 05_performance_procedures.sql  # Scalability SPs
└── docker-compose.yml
```

## 3.2 Database Schema (14 Tables)

| Table | Purpose | Key Indexes |
|-------|---------|-------------|
| `Roles` | CITIZEN, DEPARTMENT_OFFICER, NODAL_OFFICER, DISTRICT_ADMIN | RoleName UNIQUE |
| `Users` | All system users | Email, Mobile UNIQUE; RoleId, DepartmentId |
| `Departments` | Government departments | DepartmentCode UNIQUE |
| `GrievanceCategories` | Complaint categories | CategoryName UNIQUE |
| `GrievanceStatus` | Workflow statuses | StatusCode UNIQUE |
| `Grievances` | Core complaint records | GrievanceNumber UNIQUE; CitizenId, StatusId, SubmittedAt |
| `GrievanceComments` | Remarks and communication | GrievanceId |
| `GrievanceAttachments` | Uploaded files | GrievanceId |
| `Notifications` | In-app notifications | UserId, IsRead |
| `Escalations` | Escalation history | GrievanceId |
| `Feedback` | Citizen satisfaction | GrievanceId UNIQUE |
| `AuditLogs` | System audit trail | UserId, CreatedAt, EntityType |
| `SLAConfiguration` | Time-bound rules | CategoryId, DepartmentId |
| `OtpVerifications` | OTP records | Mobile, Email |

## 3.3 Stored Procedures

| Procedure | Purpose |
|-----------|---------|
| `sp_GenerateGrievanceNumber` | Atomic monthly sequence — prevents duplicate IDs |
| `sp_SearchGrievances` | Paginated search with role filters at DB level |
| `sp_GetAdminDashboardKPIs` | Admin KPI aggregation |
| `sp_GetCitizenDashboardKPIs` | Citizen KPI aggregation |
| `sp_GetOfficerDashboardKPIs` | Officer KPI aggregation |
| `sp_GetPendingEscalations` | SLA breach detection for background job |

## 3.4 Reporting Views

| View | Used For |
|------|----------|
| `vw_DepartmentGrievanceSummary` | Department performance charts |
| `vw_MonthlyGrievanceTrends` | Monthly trend line charts |
| `vw_CategoryAnalysis` | Category breakdown |
| `vw_SLABreachReport` | SLA breach PDF/Excel reports |
| `vw_CitizenFeedbackReport` | Satisfaction reports |
| `vw_ResolutionTimeAnalysis` | Average resolution time |

## 3.5 API Endpoints Reference

### Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Rate Limit | Description |
|--------|----------|------|------------|-------------|
| POST | `/register` | No | 10/hr | Citizen registration |
| POST | `/verify-otp` | No | 5/hr | OTP verification |
| POST | `/login` | No | 10/15min | Login (lockout after 5 fails) |
| POST | `/refresh-token` | No | Global | Refresh access token |
| POST | `/send-otp` | Yes | 5/hr | Resend OTP |
| POST | `/logout` | Yes | Global | Invalidate refresh token |

### Grievances (`/api/v1/grievances`)

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/track/:number` | Public | Track by reference (minimal data) |
| POST | `/` | CITIZEN | Submit grievance |
| GET | `/search` | All | Paginated search |
| GET | `/:id` | All | Get details (RBAC filtered) |
| POST | `/:id/attachments` | All | Upload file |
| POST | `/:id/comments` | All | Add comment |
| PUT | `/:id/status` | Officer+ | Update status |
| PUT | `/:id/assign` | Nodal+ | Assign to department |
| PUT | `/:id/escalate` | Nodal+ | Manual escalation |
| POST | `/:id/feedback` | CITIZEN | Submit satisfaction |
| POST | `/:id/reopen` | CITIZEN | Reopen grievance |

### Dashboard (`/api/v1/dashboard`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/kpis` | Role-aware KPI cards |
| GET | `/charts` | Analytics chart data |

### Admin (`/api/v1/admin`)

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET/POST | `/users` | ADMIN | User management |
| GET/POST | `/departments` | ADMIN | Department CRUD |
| GET/POST | `/categories` | ADMIN | Category management |
| GET/PUT | `/sla/:id` | ADMIN | SLA configuration |
| GET | `/audit-logs` | ADMIN | Audit trail |

### Reports (`/api/v1/reports`)

| Method | Endpoint | Formats |
|--------|----------|---------|
| GET | `/:type/pdf` | daily, weekly, monthly, department, sla-breach, feedback |
| GET | `/:type/excel` | Same types |

## 3.6 Authentication Flow (Detailed)

```
1. Login Request (identifier + password)
2. Check account lockout (in-memory, 5 fails → 30 min lock)
3. Find user by email OR mobile
4. bcrypt.compare(password, hash)
5. Verify citizen has IsMobileVerified = true
6. Generate access token (15 min) + refresh token (7 days)
7. Hash refresh token → store in Users.RefreshToken
8. Return tokens + user profile to client
9. Client stores in localStorage (see security notes)
10. Axios interceptor attaches Bearer token to all requests
11. On 401 → auto-refresh using refresh token → retry request
```

## 3.7 Grievance Status Workflow

| Status Code | Display Name | Who Sets It |
|------------|-------------|-------------|
| SUBMITTED | Submitted | System (on create) |
| UNDER_REVIEW | Under Review | Nodal Officer |
| ASSIGNED | Assigned | Nodal Officer |
| IN_PROGRESS | In Progress | Dept Officer |
| INFO_REQUIRED | Additional Info Required | Dept Officer |
| ACTION_TAKEN | Action Taken | Dept Officer |
| RESOLVED | Resolved | Dept Officer |
| REOPENED | Reopened | Citizen |
| CLOSED | Closed | System (after feedback) |
| ESCALATED | Escalated | Nodal/Admin/Job |

---

# Part IV — Security Architecture

## 4.1 Security Layers Implemented

### Layer 1 — Network & Transport
- HTTPS required in production (via Nginx reverse proxy)
- CORS restricted to configured frontend origin
- Request body size limited to 1 MB (prevents payload DoS)

### Layer 2 — Application Headers (Helmet)
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY (clickjacking protection)
- Strict-Transport-Security (when HTTPS enabled)
- XSS filter

### Layer 3 — Rate Limiting
| Endpoint Group | Limit | Purpose |
|---------------|-------|---------|
| Global API | 200 req / 15 min | General DoS protection |
| Login | 10 req / 15 min per IP+identifier | Brute-force prevention |
| OTP | 5 req / hour | OTP abuse prevention |
| Register | 10 req / hour | Spam registration prevention |
| Track | 30 req / 15 min | Enumeration prevention |

### Layer 4 — Authentication
- bcrypt password hashing (12 rounds)
- JWT access tokens (short-lived: 15 minutes)
- Refresh tokens hashed before DB storage
- Account lockout after 5 failed logins (30 minutes)
- OTP generated with `crypto.randomInt()` (not Math.random)
- Citizens must verify mobile OTP before first login

### Layer 5 — Authorization (RBAC)
- Role encoded in JWT payload
- `authorize()` middleware on protected routes
- Row-level access in `grievanceService`:
  - Citizens see only their grievances
  - Officers see department/assigned cases only
  - Internal comments hidden from citizens

### Layer 6 — Input Validation
- **Client:** React Hook Form + Yup
- **Server:** Yup schemas via `validate()` middleware
- `stripUnknown: true` prevents mass-assignment attacks
- `sanitizeText()` on user-provided strings (XSS mitigation)

### Layer 7 — SQL Injection Protection
- Sequelize ORM parameterized queries
- Stored procedure named parameters (`:citizenId`)
- No raw string concatenation in queries

### Layer 8 — File Upload Security
- MIME type whitelist (PDF, JPG, PNG only)
- 5 MB size limit
- UUID filenames (prevents path traversal)
- Access check before upload (`assertAccessForUpload`)

### Layer 9 — Audit Logging
- All admin mutations logged to `AuditLogs` table
- Grievance assign, status change, escalation tracked
- IP address and User-Agent captured

### Layer 10 — Production Hardening
- Server refuses to start with default JWT secrets in production
- Swagger disabled in production
- Generic error messages to clients (no stack traces)
- Winston logs errors server-side only

## 4.2 Security Checklist for Go-Live

- [ ] Change all default passwords
- [ ] Set strong JWT_SECRET and JWT_REFRESH_SECRET (256-bit random)
- [ ] Enable HTTPS with valid TLS certificate
- [ ] Set CORS_ORIGIN to exact production URL
- [ ] Configure SMTP and SMS for real notifications
- [ ] Set DB_TRUST_CERT=false with proper MSSQL TLS cert
- [ ] Restrict MSSQL port to backend server IP only
- [ ] Review AuditLogs weekly
- [ ] Enable database backups (daily)
- [ ] Consider httpOnly cookies instead of localStorage tokens

---

# Part V — Scalability & Performance

## 5.1 Current Capacity Design

| Component | Configuration | Estimated Capacity |
|-----------|--------------|-------------------|
| DB Connection Pool | 50 max connections | ~500 concurrent API requests |
| Rate Limit | 200 req/15min per IP | ~13 req/min per user |
| Pagination | Max 100 records/page | Bounded memory per request |
| Dashboard KPIs | SQL aggregation (not in-memory) | Scales to millions of grievances |
| Search | DB-level OFFSET/FETCH | Correct pagination at any scale |

## 5.2 Optimizations Applied

1. **Search pagination at DB level** — `@CitizenId` and `@AssignedOfficerId` filters in `sp_SearchGrievances` (not post-filtered in Node.js)

2. **Dashboard SQL aggregation** — KPIs computed via stored procedures and `GROUP BY` queries instead of loading all rows into memory

3. **Async notifications** — SMS/email sent without blocking HTTP response (`.catch(() => {})`)

4. **Configurable DB pool** — `DB_POOL_MAX` environment variable tunable per deployment

5. **Indexed columns** — Email, Mobile, GrievanceNumber, SubmittedAt, StatusId all indexed

6. **Background escalation** — Runs on interval, not per-request

## 5.3 Scaling Beyond Single Server

| Bottleneck | Solution |
|-----------|----------|
| Multiple API instances | Run N backend replicas behind load balancer |
| Duplicate escalation jobs | Set `ENABLE_ESCALATION_JOB=true` on ONE replica only |
| Login lockout in-memory | Migrate to Redis for shared state |
| Local file uploads | Migrate to S3 / Azure Blob Storage |
| Report generation | Move to background queue (BullMQ) |
| Session/token store | Redis for refresh token blocklist |
| Database reads | MSSQL read replica for dashboard/report queries |
| Horizontal frontend | Static files on CDN (Nginx already stateless) |

## 5.4 Recommended Hardware (District Scale)

| Users | Backend | Database | Notes |
|-------|---------|----------|-------|
| Up to 10,000 citizens | 2 CPU, 4 GB RAM | 4 CPU, 8 GB RAM, SSD | Single server OK |
| 10,000–100,000 | 2 replicas, 4 CPU each | 8 CPU, 16 GB RAM | Load balancer + read replica |
| 100,000+ | 4+ replicas + Redis + Queue | Clustered MSSQL | Full microservice consideration |

---

# Part VI — UI/UX Design System

## 6.1 Design Principles

- **Government-grade trust** — Blue primary palette conveys authority and reliability
- **Accessibility** — MUI components meet WCAG contrast requirements
- **Mobile-first** — Responsive grid, collapsible sidebar on small screens
- **Consistency** — `PageHeader`, `KPICard`, `StatusChip` reused across all pages
- **Progressive disclosure** — Role-based menus show only relevant actions

## 6.2 Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#0d47a1` | Headers, buttons, navigation |
| Secondary | `#ff6f00` | Call-to-action accents |
| Success | `#2e7d32` | Resolved status |
| Warning | `#ed6c02` | Pending, escalated |
| Error | `#d32f2f` | Reopened, SLA breach |
| Background | `#f0f4f8` | Page background |

## 6.3 Key UI Components

| Component | File | Purpose |
|-----------|------|---------|
| `AuthLayout` | `components/layout/AuthLayout.tsx` | Split-panel login/register |
| `MainLayout` | `components/layout/MainLayout.tsx` | Sidebar + app bar shell |
| `PageHeader` | `components/common/PageHeader.tsx` | Consistent page titles |
| `KPICard` | `components/common/KPICard.tsx` | Dashboard metric cards |
| `StatusChip` | `components/common/StatusChip.tsx` | Color-coded status badges |
| `LoadingState` | `components/common/LoadingState.tsx` | Unified loading spinner |
| `DashboardCharts` | `components/charts/DashboardCharts.tsx` | MUI X charts |

## 6.4 Page Map

| Route | Page | Roles |
|-------|------|-------|
| `/login` | LoginPage | Public |
| `/register` | RegisterPage | Public |
| `/dashboard` | DashboardPage | All |
| `/submit-grievance` | SubmitGrievancePage | Citizen |
| `/my-grievances` | MyGrievancesPage | All |
| `/track-grievance` | TrackGrievancePage | All |
| `/grievances/:id` | GrievanceDetailPage | All |
| `/reports` | ReportsPage | Officer+ |
| `/users` | UserManagementPage | Admin |
| `/departments` | DepartmentManagementPage | Admin |
| `/settings` | SettingsPage | Admin |

---

# Part VII — Operations & Deployment

## 7.1 Environment Variables (Complete)

See `Backend/.env.example` for full list. Critical production variables:

```env
NODE_ENV=production
JWT_SECRET=<256-bit-random>
JWT_REFRESH_SECRET=<256-bit-random>
DB_PASSWORD=<strong>
DB_POOL_MAX=50
CORS_ORIGIN=https://grievance.district.gov.in
ENABLE_ESCALATION_JOB=true
```

## 7.2 Health Checks

| Endpoint | Type | Expected |
|----------|------|----------|
| `GET /health` | Liveness | 200 — process alive |
| `GET /health/ready` | Readiness | 200 — DB connected |

## 7.3 Database Setup Order

```powershell
sqlcmd -i database\01_schema.sql
sqlcmd -i database\02_stored_procedures.sql
sqlcmd -i database\03_views.sql
sqlcmd -i database\05_performance_procedures.sql
cd Backend && npm run seed
```

## 7.4 Log Files

| File | Content |
|------|---------|
| `Backend/logs/combined.log` | All log levels |
| `Backend/logs/error.log` | Errors only |

## 7.5 Monitoring Recommendations

- Alert on `/health/ready` returning 503
- Alert on `error.log` spike
- Weekly review of `AuditLogs` table
- Monthly review of `vw_SLABreachReport`
- Track `RATE_LIMIT` 429 responses for attack detection

---

## Quick Reference — Default Credentials

| Role | Email | Password |
|------|-------|----------|
| District Admin | admin@dgp.gov.in | Admin@123 |
| Citizen | citizen@example.com | Admin@123 |

> Run `npm run seed` in Backend to create users with properly hashed passwords.

---

*This document is the authoritative reference for the District Grievance Redressal Portal. For deployment steps, see [DEPLOYMENT.md](./DEPLOYMENT.md). For quick start, see [README.md](./README.md).*
