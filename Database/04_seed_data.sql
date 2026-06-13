USE DistrictGrievancePortal;
GO

-- Roles
INSERT INTO dbo.Roles (RoleName, Description) VALUES
('CITIZEN', 'Citizen user who can submit and track grievances'),
('DEPARTMENT_OFFICER', 'Department officer who processes assigned grievances'),
('NODAL_OFFICER', 'Nodal officer who assigns and escalates grievances'),
('DISTRICT_ADMIN', 'District Administrator with full system access');
GO

-- Grievance Statuses
INSERT INTO dbo.GrievanceStatus (StatusName, StatusCode, Description, DisplayOrder) VALUES
('Submitted', 'SUBMITTED', 'Grievance submitted by citizen', 1),
('Under Review', 'UNDER_REVIEW', 'Being reviewed by nodal officer', 2),
('Assigned', 'ASSIGNED', 'Assigned to department', 3),
('In Progress', 'IN_PROGRESS', 'Department investigating', 4),
('Additional Info Required', 'INFO_REQUIRED', 'Waiting for additional information', 5),
('Action Taken', 'ACTION_TAKEN', 'Action taken by department', 6),
('Resolved', 'RESOLVED', 'Grievance resolved', 7),
('Reopened', 'REOPENED', 'Reopened by citizen', 8),
('Closed', 'CLOSED', 'Grievance closed after feedback', 9),
('Escalated', 'ESCALATED', 'Escalated to higher authority', 10);
GO

-- Categories
INSERT INTO dbo.GrievanceCategories (CategoryName, Description) VALUES
('Revenue', 'Revenue related grievances'),
('Land Records', 'Land records and mutation issues'),
('Agriculture', 'Agriculture and farming related'),
('Health', 'Health and medical services'),
('Education', 'Education related grievances'),
('Electricity', 'Electricity supply issues'),
('Water Supply', 'Water supply and sanitation'),
('Roads', 'Road infrastructure grievances'),
('Panchayat', 'Panchayat related issues'),
('Municipal Services', 'Municipal corporation services'),
('Social Welfare', 'Social welfare schemes'),
('Police', 'Law and order related'),
('Transport', 'Transport and vehicle related'),
('Tourism', 'Tourism related grievances'),
('Other', 'Other miscellaneous grievances');
GO

-- Departments
INSERT INTO dbo.Departments (DepartmentName, DepartmentCode, Description) VALUES
('Revenue Department', 'REV', 'Handles revenue related matters'),
('Land Records', 'LAND', 'Land records and survey'),
('Agriculture Department', 'AGR', 'Agriculture and horticulture'),
('Health Department', 'HLT', 'Public health services'),
('Education Department', 'EDU', 'School education'),
('Electricity Board', 'ELEC', 'Power supply'),
('Water Resources', 'WATER', 'Water supply department'),
('Public Works', 'PWD', 'Roads and infrastructure'),
('Panchayat Raj', 'PNCH', 'Panchayat administration'),
('Municipal Corporation', 'MUNI', 'Urban local body'),
('Social Welfare', 'SW', 'Welfare schemes'),
('Police Department', 'POL', 'Law enforcement'),
('Transport Department', 'TRANS', 'Transport services'),
('Tourism Department', 'TOUR', 'Tourism promotion'),
('General Administration', 'GA', 'General administrative matters');
GO

-- SLA Configuration (default)
INSERT INTO dbo.SLAConfiguration (ReminderDays, EscalationNodalDays, EscalationAdminDays, ResolutionDays) VALUES
(3, 7, 15, 30);
GO

-- Default Admin User (password: Admin@123)
-- Recommended: use `npm run seed` in backend for bcrypt hashes instead of this SQL insert
INSERT INTO dbo.Users (RoleId, FullName, Email, Mobile, PasswordHash, IsEmailVerified, IsMobileVerified, IsActive)
VALUES (4, 'District Administrator', 'admin@dgp.gov.in', '9876543210',
'$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G2oYqKqH5xK5Xe', 1, 1, 1);
GO

-- Nodal Officer (password: Officer@123)
INSERT INTO dbo.Users (RoleId, FullName, Email, Mobile, PasswordHash, IsEmailVerified, IsMobileVerified, IsActive)
VALUES (3, 'Nodal Officer', 'nodal@dgp.gov.in', '9876543211',
'$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G2oYqKqH5xK5Xe', 1, 1, 1);
GO

-- Department Officer (password: Officer@123)
INSERT INTO dbo.Users (RoleId, DepartmentId, FullName, Email, Mobile, PasswordHash, IsEmailVerified, IsMobileVerified, IsActive)
VALUES (2, 1, 'Revenue Officer', 'revenue@dgp.gov.in', '9876543212',
'$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G2oYqKqH5xK5Xe', 1, 1, 1);
GO

-- Sample Citizen (password: Citizen@123)
INSERT INTO dbo.Users (RoleId, FullName, Email, Mobile, PasswordHash, IsEmailVerified, IsMobileVerified, IsActive)
VALUES (1, 'Rajesh Kumar', 'rajesh@example.com', '9876543213',
'$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.G2oYqKqH5xK5Xe', 1, 1, 1);
GO

PRINT 'Seed data inserted successfully.';
PRINT 'Default passwords: Admin@123 / Officer@123 / Citizen@123';
GO
select * from GrievanceStatus
SELECT local_tcp_port
FROM sys.dm_exec_connections
WHERE session_id = @@SPID;
GO