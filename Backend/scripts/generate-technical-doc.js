/**
 * Generates Tirap District Grievance Redressal Portal — Technical Documentation (DOCX)
 * Run: node scripts/generate-technical-doc.js
 */
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
} = require('docx');

const PORTAL = 'Tirap District Grievance Redressal Portal';
const OUTPUT = path.resolve(__dirname, '../../Tirap_District_Grievance_Portal_Technical_Documentation.docx');

function h1(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 200 } });
}
function h2(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 160 } });
}
function h3(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 120 } });
}
function p(text) {
  return new Paragraph({ children: [new TextRun({ text })], spacing: { after: 120 } });
}
function bullet(text) {
  return new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 80 } });
}
function code(text) {
  return new Paragraph({
    children: [new TextRun({ text, font: 'Consolas', size: 20 })],
    spacing: { after: 100 },
  });
}

function table(headers, rows) {
  const headerCells = headers.map((h) => new TableCell({
    children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })],
    shading: { type: ShadingType.CLEAR, fill: 'D6EAF8' },
  }));
  const dataRows = rows.map((row) => new TableRow({
    children: row.map((cell) => new TableCell({
      children: [new Paragraph({ text: String(cell) })],
    })),
  }));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1 },
      bottom: { style: BorderStyle.SINGLE, size: 1 },
      left: { style: BorderStyle.SINGLE, size: 1 },
      right: { style: BorderStyle.SINGLE, size: 1 },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
      insideVertical: { style: BorderStyle.SINGLE, size: 1 },
    },
    rows: [new TableRow({ children: headerCells }), ...dataRows],
  });
}

const doc = new Document({
  creator: 'DGP Development Team',
  title: `${PORTAL} — Technical Documentation`,
  description: 'Technical documentation for Tirap District Grievance Redressal Portal',
  sections: [{
    properties: {},
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [new TextRun({ text: PORTAL, bold: true, size: 36 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
        children: [new TextRun({ text: 'Technical Documentation', size: 28, color: '1A5276' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Version 1.0  |  June 2026  |  District Administration, Tirap', italics: true })],
      }),

      h1('1. Executive Summary'),
      p(`${PORTAL} (DGP) is a full-stack web application that enables citizens to submit and track grievances online, and enables district officials to assign, process, escalate, and resolve complaints through a structured workflow with SLA-based automation.`),
      p('The system is built as a monorepo with a React frontend, Node.js/Express REST API backend, and Microsoft SQL Server database.'),

      h1('2. Technology Stack'),
      table(['Layer', 'Technology', 'Purpose'], [
        ['Frontend', 'React 18, TypeScript, Vite', 'Single-page web application'],
        ['UI Framework', 'Material UI (MUI)', 'Responsive government-grade UI'],
        ['State Management', 'Redux Toolkit', 'Auth, grievances, dashboard state'],
        ['Forms / Validation', 'React Hook Form + Yup', 'Client-side validation'],
        ['Backend', 'Node.js 20, Express, TypeScript', 'REST API server'],
        ['ORM', 'Sequelize', 'Database access and models'],
        ['Database', 'Microsoft SQL Server (Express/Standard)', 'Persistent data store'],
        ['Authentication', 'JWT + Refresh Tokens, bcrypt', 'Secure login and sessions'],
        ['API Documentation', 'Swagger/OpenAPI', 'Interactive API docs at /api-docs'],
        ['Logging', 'Winston', 'Structured application logs'],
        ['Deployment', 'Docker, Docker Compose', 'Containerized deployment'],
      ]),

      h1('3. System Architecture'),
      h2('3.1 High-Level Architecture'),
      code('Browser (Citizen / Officer / Admin)'),
      code('    ↓ HTTPS'),
      code('React SPA (Port 5173 dev / 3000 prod)'),
      code('    ↓ REST JSON /api/v1'),
      code('Express API (Port 5000)'),
      code('    ├── Microsoft SQL Server (Grievance data, users, audit)'),
      code('    └── File Storage (uploads/, PDF reports)'),

      h2('3.2 Backend Request Pipeline'),
      bullet('Rate limiting (global + per-endpoint)'),
      bullet('Helmet security headers'),
      bullet('CORS validation'),
      bullet('JWT authentication (authenticate middleware)'),
      bullet('Role-based authorization (authorize middleware)'),
      bullet('Yup request validation (validate middleware)'),
      bullet('Audit logging for admin mutations'),
      bullet('Controller → Service → Model / Stored Procedure'),

      h2('3.3 Frontend Architecture'),
      bullet('React Router with ProtectedRoute (role-based pages)'),
      bullet('Axios HTTP client with automatic token refresh on 401'),
      bullet('Redux slices: auth, grievances, dashboard, notifications'),
      bullet('API base URL: /api/v1 (proxied to backend in development)'),

      h1('4. Project Structure'),
      code('GrievanceP/'),
      code('├── Backend/          # Node.js REST API'),
      code('│   ├── src/config/       # Environment, DB, Swagger'),
      code('│   ├── src/controllers/  # HTTP handlers'),
      code('│   ├── src/middleware/   # Auth, validation, security, upload'),
      code('│   ├── src/models/       # Sequelize ORM models'),
      code('│   ├── src/routes/       # API route definitions'),
      code('│   ├── src/services/     # Business logic'),
      code('│   ├── src/validators/   # Server-side Yup schemas'),
      code('│   ├── src/jobs/         # Escalation scheduler'),
      code('│   └── src/scripts/      # DB seed script'),
      code('├── Frontend/         # React SPA'),
      code('│   └── src/pages/        # Login, Dashboard, Grievances, Admin'),
      code('├── database/         # SQL scripts'),
      code('│   ├── 01_schema.sql'),
      code('│   ├── 02_stored_procedures.sql'),
      code('│   ├── 03_views.sql'),
      code('│   ├── 04_seed_data.sql'),
      code('│   └── 05_performance_procedures.sql'),
      code('└── docker-compose.yml'),

      h1('5. User Roles & Access Control'),
      table(['Role', 'Code', 'Capabilities'], [
        ['Citizen', 'CITIZEN', 'Register, submit grievances, track, feedback, reopen'],
        ['Department Officer', 'DEPARTMENT_OFFICER', 'View assigned cases, update status, add comments'],
        ['Nodal Officer', 'NODAL_OFFICER', 'View all grievances, assign to departments, escalate'],
        ['District Admin', 'DISTRICT_ADMIN', 'Full access, user management, departments, SLA, reports'],
      ]),
      p('Authorization is enforced server-side via JWT role claims. Frontend route guards are for UX only.'),

      h1('6. Grievance Reference Number Generation'),
      h2('6.1 Format'),
      code('DGP-YYYYMM-NNNNNN'),
      p('Example: DGP-202606-000001'),
      table(['Segment', 'Description', 'Example'], [
        ['DGP', 'Portal prefix', 'DGP'],
        ['YYYYMM', 'Year and month (UTC)', '202606'],
        ['NNNNNN', '6-digit monthly serial (zero-padded)', '000001'],
      ]),

      h2('6.2 Generation Logic'),
      bullet('Stored procedure: sp_GenerateGrievanceNumber'),
      bullet('Sequence table: GrievanceNumberSequence (YearMonth, LastNumber)'),
      bullet('Runs inside a SQL transaction — safe for concurrent submissions'),
      bullet('Counter resets to 000001 each new calendar month'),

      h2('6.3 Capacity'),
      table(['Limit', 'Value'], [
        ['Maximum per month', '999,999 grievances'],
        ['Maximum per year', '~11.9 million (12 × 999,999)'],
        ['Database storage', 'Unlimited (subject to disk capacity)'],
      ]),

      h1('7. Grievance Workflow'),
      code('SUBMITTED → UNDER_REVIEW → ASSIGNED → IN_PROGRESS → ACTION_TAKEN → RESOLVED → CLOSED'),
      p('Citizens may REOPEN a resolved grievance if unsatisfied.'),
      h2('7.1 Automatic Escalation (SLA Job)'),
      table(['Days Pending', 'Action'], [
        ['3 days', 'Reminder notification'],
        ['7 days', 'Escalate to Nodal Officer'],
        ['15 days', 'Escalate to District Administrator'],
        ['30 days (default)', 'Resolution SLA target'],
      ]),

      h1('8. Database Design'),
      h2('8.1 Core Tables'),
      table(['Table', 'Purpose'], [
        ['Users', 'Citizens, officers, nodal, admin accounts'],
        ['Roles', 'CITIZEN, DEPARTMENT_OFFICER, NODAL_OFFICER, DISTRICT_ADMIN'],
        ['Departments', 'Government departments (Revenue, Health, Electricity, etc.)'],
        ['Grievances', 'Main complaint records'],
        ['GrievanceStatus', 'Workflow status definitions'],
        ['GrievanceCategories', 'Complaint categories'],
        ['GrievanceComments', 'Public and internal remarks'],
        ['GrievanceAttachments', 'Uploaded documents'],
        ['Notifications', 'In-app notifications'],
        ['Escalations', 'Escalation history'],
        ['Feedback', 'Citizen satisfaction ratings'],
        ['AuditLogs', 'Admin action audit trail'],
        ['SLAConfiguration', 'Reminder/escalation/resolution rules'],
        ['OtpVerifications', 'OTP records (optional)'],
        ['GrievanceNumberSequence', 'Monthly ID counter'],
      ]),

      h2('8.2 Key Stored Procedures'),
      table(['Procedure', 'Purpose'], [
        ['sp_GenerateGrievanceNumber', 'Atomic grievance ID generation'],
        ['sp_SearchGrievances', 'Paginated search with role-based filters'],
        ['sp_GetAdminDashboardKPIs', 'Admin dashboard statistics'],
        ['sp_GetCitizenDashboardKPIs', 'Citizen dashboard statistics'],
        ['sp_GetOfficerDashboardKPIs', 'Officer dashboard statistics'],
        ['sp_GetPendingEscalations', 'SLA breach detection for background job'],
      ]),

      h2('8.3 Reporting Views'),
      bullet('vw_DepartmentGrievanceSummary'),
      bullet('vw_MonthlyGrievanceTrends'),
      bullet('vw_CategoryAnalysis'),
      bullet('vw_SLABreachReport'),
      bullet('vw_CitizenFeedbackReport'),
      bullet('vw_ResolutionTimeAnalysis'),

      h1('9. REST API Reference'),
      p('Base URL: http://localhost:5000/api/v1  |  Swagger: http://localhost:5000/api-docs'),

      h2('9.1 Authentication'),
      table(['Method', 'Endpoint', 'Description'], [
        ['POST', '/auth/register', 'Citizen self-registration'],
        ['POST', '/auth/login', 'Login with email or mobile'],
        ['POST', '/auth/verify-otp', 'OTP verification (if enabled)'],
        ['POST', '/auth/refresh-token', 'Refresh access token'],
        ['POST', '/auth/logout', 'Logout and invalidate refresh token'],
      ]),

      h2('9.2 Grievances'),
      table(['Method', 'Endpoint', 'Access'], [
        ['GET', '/grievances/track/:number', 'Public — track by reference'],
        ['POST', '/grievances', 'Citizen — submit grievance'],
        ['GET', '/grievances/search', 'Authenticated — paginated search'],
        ['GET', '/grievances/:id', 'Authenticated — details (RBAC)'],
        ['GET', '/grievances/:id/acknowledgement', 'Authenticated — acknowledgement data'],
        ['PUT', '/grievances/:id/assign', 'Nodal/Admin — assign to department'],
        ['PUT', '/grievances/:id/status', 'Officer+ — update status'],
        ['POST', '/grievances/:id/feedback', 'Citizen — satisfaction feedback'],
        ['POST', '/grievances/:id/reopen', 'Citizen — reopen grievance'],
      ]),

      h2('9.3 Admin'),
      table(['Method', 'Endpoint', 'Description'], [
        ['GET', '/admin/users', 'List staff users'],
        ['POST', '/admin/users', 'Create officer/nodal/admin with password'],
        ['PUT', '/admin/users/:id', 'Update user / activate / deactivate'],
        ['PUT', '/admin/users/:id/password', 'Reset staff password'],
        ['GET/POST', '/admin/departments', 'Department management'],
        ['GET/POST', '/admin/categories', 'Category management'],
        ['GET/PUT', '/admin/sla/:id', 'SLA configuration'],
        ['GET', '/admin/audit-logs', 'Audit trail'],
      ]),

      h1('10. Authentication & Security'),
      h2('10.1 Authentication'),
      bullet('Passwords hashed with bcrypt (12 rounds)'),
      bullet('JWT access token: 15 minutes expiry'),
      bullet('Refresh token: 7 days, hashed before database storage'),
      bullet('Login lockout: 5 failed attempts → 30 minute lockout'),
      bullet('OTP verification: configurable via DISABLE_OTP=true in .env (currently disabled for citizens)'),

      h2('10.2 Security Controls'),
      bullet('Helmet HTTP security headers'),
      bullet('Rate limiting on login, register, OTP, and track endpoints'),
      bullet('Server-side Yup validation on all mutating endpoints'),
      bullet('Row-level access control in grievance service'),
      bullet('File upload: PDF/JPG/PNG only, 5 MB max, UUID filenames'),
      bullet('Audit logging for admin and grievance mutations'),

      h1('11. Environment Configuration'),
      table(['Variable', 'Description', 'Example'], [
        ['DB_HOST', 'SQL Server host', 'localhost'],
        ['DB_INSTANCE', 'Named instance', 'SQLEXPRESS'],
        ['DB_NAME', 'Database name', 'DistrictGrievancePortal'],
        ['DB_USER / DB_PASSWORD', 'SQL credentials', 'dgp_user'],
        ['PORT', 'API port', '5000'],
        ['JWT_SECRET', 'Access token secret', '(strong random string)'],
        ['JWT_REFRESH_SECRET', 'Refresh token secret', '(strong random string)'],
        ['CORS_ORIGIN', 'Frontend URL', 'http://localhost:5173'],
        ['DISABLE_OTP', 'Skip OTP for citizens', 'true'],
        ['UPLOAD_PATH', 'File upload directory', './uploads'],
        ['ENABLE_ESCALATION_JOB', 'Auto-escalation scheduler', 'true'],
      ]),

      h1('12. Installation & Deployment'),
      h2('12.1 Database Setup (run in order)'),
      code('sqlcmd -S localhost\\SQLEXPRESS -E -i database\\01_schema.sql'),
      code('sqlcmd -S localhost\\SQLEXPRESS -E -i database\\02_stored_procedures.sql'),
      code('sqlcmd -S localhost\\SQLEXPRESS -E -i database\\03_views.sql'),
      code('sqlcmd -S localhost\\SQLEXPRESS -E -i database\\05_performance_procedures.sql'),
      code('cd Backend && npm run seed'),

      h2('12.2 Development'),
      code('cd Backend  →  npm install  →  npm run dev     (Port 5000)'),
      code('cd Frontend →  npm install  →  npm start       (Port 5173)'),

      h2('12.3 Docker'),
      code('docker-compose up -d --build'),
      p('Frontend: http://localhost:3000  |  API: http://localhost:5000'),

      h1('13. Default Login Credentials (Development)'),
      p('All seeded accounts use password: Admin@123'),
      table(['Role', 'Email', 'Notes'], [
        ['District Admin', 'admin@dgp.gov.in', 'Full system access, User Management'],
        ['Nodal Officer', 'nodal@dgp.gov.in', 'Assign and escalate grievances'],
        ['Dept Officer (Revenue)', 'rev@dgp.gov.in', 'Assigned cases only'],
        ['Dept Officer (Electricity)', 'elec@dgp.gov.in', 'Assigned cases only'],
        ['Citizen', 'citizen@example.com', 'Self-service grievance submission'],
      ]),
      p('Department officers follow pattern: {deptcode}@dgp.gov.in (e.g. hlt@dgp.gov.in, pwd@dgp.gov.in).'),

      h1('14. Admin — Creating Staff Users'),
      p('District Admin can create login accounts for officers, nodal officers, and other admins via:'),
      bullet('Login as admin@dgp.gov.in'),
      bullet('Navigate to User Management in the sidebar'),
      bullet('Click Create Staff User'),
      bullet('Enter name, email, mobile, password, role, and department (for officers)'),
      bullet('Use Reset Password to change passwords for existing staff'),
      p('Citizens register themselves on the public Register page — admin does not create citizen accounts.'),

      h1('15. Monitoring & Logs'),
      bullet('Application logs: Backend/logs/ (Winston)'),
      bullet('Health check: GET /health'),
      bullet('Swagger API docs: GET /api-docs (disabled in production)'),
      bullet('Audit trail: Admin → Audit Logs or AuditLogs database table'),

      h1('16. Production Checklist'),
      bullet('Change all default passwords'),
      bullet('Set strong JWT_SECRET and JWT_REFRESH_SECRET'),
      bullet('Enable HTTPS via reverse proxy (Nginx)'),
      bullet('Restrict CORS_ORIGIN to production domain'),
      bullet('Configure SMTP and SMS for notifications'),
      bullet('Enable daily database backups'),
      bullet('Set DISABLE_OTP=false if OTP verification is required'),
      bullet('Review AuditLogs regularly'),

      new Paragraph({
        spacing: { before: 600 },
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: '— End of Document —', italics: true, color: '666666' })],
      }),
    ],
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(OUTPUT, buffer);
  console.log(`Created: ${OUTPUT}`);
}).catch((err) => {
  console.error('Failed to generate document:', err);
  process.exit(1);
});
