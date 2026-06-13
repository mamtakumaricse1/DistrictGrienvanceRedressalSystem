-- ============================================================
-- District Grievance Redressal Portal - Database Schema
-- Microsoft SQL Server
-- ============================================================

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'DistrictGrievancePortal')
BEGIN
    CREATE DATABASE DistrictGrievancePortal;
END
GO

USE DistrictGrievancePortal;
GO

-- ============================================================
-- ROLES
-- ============================================================
IF OBJECT_ID('dbo.Roles', 'U') IS NOT NULL DROP TABLE dbo.Roles;
CREATE TABLE dbo.Roles (
    RoleId          INT IDENTITY(1,1) PRIMARY KEY,
    RoleName        NVARCHAR(50) NOT NULL UNIQUE,
    Description     NVARCHAR(255) NULL,
    IsActive        BIT NOT NULL DEFAULT 1,
    CreatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- ============================================================
-- DEPARTMENTS
-- ============================================================
IF OBJECT_ID('dbo.Departments', 'U') IS NOT NULL DROP TABLE dbo.Departments;
CREATE TABLE dbo.Departments (
    DepartmentId    INT IDENTITY(1,1) PRIMARY KEY,
    DepartmentName  NVARCHAR(100) NOT NULL UNIQUE,
    DepartmentCode  NVARCHAR(20) NOT NULL UNIQUE,
    Description     NVARCHAR(500) NULL,
    HeadOfficerId   INT NULL,
    IsActive        BIT NOT NULL DEFAULT 1,
    CreatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- ============================================================
-- USERS
-- ============================================================
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
CREATE TABLE dbo.Users (
    UserId              INT IDENTITY(1,1) PRIMARY KEY,
    RoleId              INT NOT NULL,
    DepartmentId        INT NULL,
    FullName            NVARCHAR(150) NOT NULL,
    Email               NVARCHAR(150) NOT NULL,
    Mobile              NVARCHAR(15) NOT NULL,
    PasswordHash        NVARCHAR(255) NOT NULL,
    IsEmailVerified     BIT NOT NULL DEFAULT 0,
    IsMobileVerified    BIT NOT NULL DEFAULT 0,
    IsActive            BIT NOT NULL DEFAULT 1,
    LastLoginAt         DATETIME2 NULL,
    RefreshToken        NVARCHAR(500) NULL,
    RefreshTokenExpiry  DATETIME2 NULL,
    CreatedAt           DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt           DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Users_Roles FOREIGN KEY (RoleId) REFERENCES dbo.Roles(RoleId),
    CONSTRAINT FK_Users_Departments FOREIGN KEY (DepartmentId) REFERENCES dbo.Departments(DepartmentId)
);

CREATE UNIQUE INDEX IX_Users_Email ON dbo.Users(Email);
CREATE UNIQUE INDEX IX_Users_Mobile ON dbo.Users(Mobile);
CREATE INDEX IX_Users_RoleId ON dbo.Users(RoleId);
CREATE INDEX IX_Users_DepartmentId ON dbo.Users(DepartmentId);

-- Add FK for Department Head after Users table exists
ALTER TABLE dbo.Departments
ADD CONSTRAINT FK_Departments_HeadOfficer FOREIGN KEY (HeadOfficerId) REFERENCES dbo.Users(UserId);

-- ============================================================
-- GRIEVANCE CATEGORIES
-- ============================================================
IF OBJECT_ID('dbo.GrievanceCategories', 'U') IS NOT NULL DROP TABLE dbo.GrievanceCategories;
CREATE TABLE dbo.GrievanceCategories (
    CategoryId      INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName    NVARCHAR(100) NOT NULL UNIQUE,
    Description     NVARCHAR(500) NULL,
    IsActive        BIT NOT NULL DEFAULT 1,
    CreatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- ============================================================
-- GRIEVANCE STATUS
-- ============================================================
IF OBJECT_ID('dbo.GrievanceStatus', 'U') IS NOT NULL DROP TABLE dbo.GrievanceStatus;
CREATE TABLE dbo.GrievanceStatus (
    StatusId        INT IDENTITY(1,1) PRIMARY KEY,
    StatusName      NVARCHAR(50) NOT NULL UNIQUE,
    StatusCode      NVARCHAR(30) NOT NULL UNIQUE,
    Description     NVARCHAR(255) NULL,
    DisplayOrder    INT NOT NULL DEFAULT 0,
    IsActive        BIT NOT NULL DEFAULT 1
);

-- ============================================================
-- SLA CONFIGURATION
-- ============================================================
IF OBJECT_ID('dbo.SLAConfiguration', 'U') IS NOT NULL DROP TABLE dbo.SLAConfiguration;
CREATE TABLE dbo.SLAConfiguration (
    SLAConfigId         INT IDENTITY(1,1) PRIMARY KEY,
    CategoryId          INT NULL,
    DepartmentId        INT NULL,
    ReminderDays        INT NOT NULL DEFAULT 3,
    EscalationNodalDays INT NOT NULL DEFAULT 7,
    EscalationAdminDays INT NOT NULL DEFAULT 15,
    ResolutionDays      INT NOT NULL DEFAULT 30,
    IsActive            BIT NOT NULL DEFAULT 1,
    CreatedAt           DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt           DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_SLA_Category FOREIGN KEY (CategoryId) REFERENCES dbo.GrievanceCategories(CategoryId),
    CONSTRAINT FK_SLA_Department FOREIGN KEY (DepartmentId) REFERENCES dbo.Departments(DepartmentId)
);

-- ============================================================
-- GRIEVANCES
-- ============================================================
IF OBJECT_ID('dbo.Grievances', 'U') IS NOT NULL DROP TABLE dbo.Grievances;
CREATE TABLE dbo.Grievances (
    GrievanceId         INT IDENTITY(1,1) PRIMARY KEY,
    GrievanceNumber     NVARCHAR(20) NOT NULL UNIQUE,
    CitizenId           INT NOT NULL,
    CategoryId          INT NOT NULL,
    DepartmentId        INT NULL,
    AssignedOfficerId   INT NULL,
    NodalOfficerId      INT NULL,
    StatusId            INT NOT NULL,
    Subject             NVARCHAR(255) NOT NULL,
    Description         NVARCHAR(MAX) NOT NULL,
    Location            NVARCHAR(255) NULL,
    Priority            NVARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    SubmittedAt         DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    AssignedAt          DATETIME2 NULL,
    ResolvedAt          DATETIME2 NULL,
    ClosedAt            DATETIME2 NULL,
    DueDate             DATETIME2 NULL,
    IsEscalated         BIT NOT NULL DEFAULT 0,
    EscalationLevel     INT NOT NULL DEFAULT 0,
    ReopenCount         INT NOT NULL DEFAULT 0,
    CreatedAt           DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt           DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Grievances_Citizen FOREIGN KEY (CitizenId) REFERENCES dbo.Users(UserId),
    CONSTRAINT FK_Grievances_Category FOREIGN KEY (CategoryId) REFERENCES dbo.GrievanceCategories(CategoryId),
    CONSTRAINT FK_Grievances_Department FOREIGN KEY (DepartmentId) REFERENCES dbo.Departments(DepartmentId),
    CONSTRAINT FK_Grievances_AssignedOfficer FOREIGN KEY (AssignedOfficerId) REFERENCES dbo.Users(UserId),
    CONSTRAINT FK_Grievances_NodalOfficer FOREIGN KEY (NodalOfficerId) REFERENCES dbo.Users(UserId),
    CONSTRAINT FK_Grievances_Status FOREIGN KEY (StatusId) REFERENCES dbo.GrievanceStatus(StatusId)
);

CREATE INDEX IX_Grievances_CitizenId ON dbo.Grievances(CitizenId);
CREATE INDEX IX_Grievances_DepartmentId ON dbo.Grievances(DepartmentId);
CREATE INDEX IX_Grievances_StatusId ON dbo.Grievances(StatusId);
CREATE INDEX IX_Grievances_CategoryId ON dbo.Grievances(CategoryId);
CREATE INDEX IX_Grievances_SubmittedAt ON dbo.Grievances(SubmittedAt);
CREATE INDEX IX_Grievances_GrievanceNumber ON dbo.Grievances(GrievanceNumber);

-- ============================================================
-- GRIEVANCE COMMENTS
-- ============================================================
IF OBJECT_ID('dbo.GrievanceComments', 'U') IS NOT NULL DROP TABLE dbo.GrievanceComments;
CREATE TABLE dbo.GrievanceComments (
    CommentId       INT IDENTITY(1,1) PRIMARY KEY,
    GrievanceId     INT NOT NULL,
    UserId          INT NOT NULL,
    Comment         NVARCHAR(MAX) NOT NULL,
    IsInternal      BIT NOT NULL DEFAULT 0,
    CreatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Comments_Grievance FOREIGN KEY (GrievanceId) REFERENCES dbo.Grievances(GrievanceId),
    CONSTRAINT FK_Comments_User FOREIGN KEY (UserId) REFERENCES dbo.Users(UserId)
);

CREATE INDEX IX_GrievanceComments_GrievanceId ON dbo.GrievanceComments(GrievanceId);

-- ============================================================
-- GRIEVANCE ATTACHMENTS
-- ============================================================
IF OBJECT_ID('dbo.GrievanceAttachments', 'U') IS NOT NULL DROP TABLE dbo.GrievanceAttachments;
CREATE TABLE dbo.GrievanceAttachments (
    AttachmentId    INT IDENTITY(1,1) PRIMARY KEY,
    GrievanceId     INT NOT NULL,
    UploadedBy      INT NOT NULL,
    FileName        NVARCHAR(255) NOT NULL,
    OriginalName    NVARCHAR(255) NOT NULL,
    FilePath        NVARCHAR(500) NOT NULL,
    FileSize        BIGINT NOT NULL,
    MimeType        NVARCHAR(100) NOT NULL,
    AttachmentType  NVARCHAR(50) NOT NULL DEFAULT 'SUPPORTING',
    CreatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Attachments_Grievance FOREIGN KEY (GrievanceId) REFERENCES dbo.Grievances(GrievanceId),
    CONSTRAINT FK_Attachments_User FOREIGN KEY (UploadedBy) REFERENCES dbo.Users(UserId)
);

CREATE INDEX IX_GrievanceAttachments_GrievanceId ON dbo.GrievanceAttachments(GrievanceId);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
IF OBJECT_ID('dbo.Notifications', 'U') IS NOT NULL DROP TABLE dbo.Notifications;
CREATE TABLE dbo.Notifications (
    NotificationId  INT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NOT NULL,
    GrievanceId     INT NULL,
    Title           NVARCHAR(200) NOT NULL,
    Message         NVARCHAR(MAX) NOT NULL,
    Type            NVARCHAR(50) NOT NULL,
    Channel         NVARCHAR(20) NOT NULL DEFAULT 'IN_APP',
    IsRead          BIT NOT NULL DEFAULT 0,
    SentAt          DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Notifications_User FOREIGN KEY (UserId) REFERENCES dbo.Users(UserId),
    CONSTRAINT FK_Notifications_Grievance FOREIGN KEY (GrievanceId) REFERENCES dbo.Grievances(GrievanceId)
);

CREATE INDEX IX_Notifications_UserId ON dbo.Notifications(UserId);
CREATE INDEX IX_Notifications_IsRead ON dbo.Notifications(IsRead);

-- ============================================================
-- ESCALATIONS
-- ============================================================
IF OBJECT_ID('dbo.Escalations', 'U') IS NOT NULL DROP TABLE dbo.Escalations;
CREATE TABLE dbo.Escalations (
    EscalationId    INT IDENTITY(1,1) PRIMARY KEY,
    GrievanceId     INT NOT NULL,
    EscalationLevel INT NOT NULL,
    EscalatedTo     INT NOT NULL,
    Reason          NVARCHAR(500) NOT NULL,
    EscalatedAt     DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    ResolvedAt      DATETIME2 NULL,
    CONSTRAINT FK_Escalations_Grievance FOREIGN KEY (GrievanceId) REFERENCES dbo.Grievances(GrievanceId),
    CONSTRAINT FK_Escalations_User FOREIGN KEY (EscalatedTo) REFERENCES dbo.Users(UserId)
);

CREATE INDEX IX_Escalations_GrievanceId ON dbo.Escalations(GrievanceId);

-- ============================================================
-- FEEDBACK
-- ============================================================
IF OBJECT_ID('dbo.Feedback', 'U') IS NOT NULL DROP TABLE dbo.Feedback;
CREATE TABLE dbo.Feedback (
    FeedbackId      INT IDENTITY(1,1) PRIMARY KEY,
    GrievanceId     INT NOT NULL UNIQUE,
    CitizenId       INT NOT NULL,
    Rating          INT NOT NULL CHECK (Rating BETWEEN 1 AND 5),
    Comments        NVARCHAR(MAX) NULL,
    IsSatisfied     BIT NOT NULL,
    SubmittedAt     DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Feedback_Grievance FOREIGN KEY (GrievanceId) REFERENCES dbo.Grievances(GrievanceId),
    CONSTRAINT FK_Feedback_Citizen FOREIGN KEY (CitizenId) REFERENCES dbo.Users(UserId)
);

-- ============================================================
-- AUDIT LOGS
-- ============================================================
IF OBJECT_ID('dbo.AuditLogs', 'U') IS NOT NULL DROP TABLE dbo.AuditLogs;
CREATE TABLE dbo.AuditLogs (
    AuditLogId      BIGINT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NULL,
    Action          NVARCHAR(100) NOT NULL,
    EntityType      NVARCHAR(50) NOT NULL,
    EntityId        INT NULL,
    OldValues       NVARCHAR(MAX) NULL,
    NewValues       NVARCHAR(MAX) NULL,
    IpAddress       NVARCHAR(45) NULL,
    UserAgent       NVARCHAR(500) NULL,
    CreatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_AuditLogs_User FOREIGN KEY (UserId) REFERENCES dbo.Users(UserId)
);

CREATE INDEX IX_AuditLogs_UserId ON dbo.AuditLogs(UserId);
CREATE INDEX IX_AuditLogs_CreatedAt ON dbo.AuditLogs(CreatedAt);
CREATE INDEX IX_AuditLogs_EntityType ON dbo.AuditLogs(EntityType);

-- ============================================================
-- OTP VERIFICATION
-- ============================================================
IF OBJECT_ID('dbo.OtpVerifications', 'U') IS NOT NULL DROP TABLE dbo.OtpVerifications;
CREATE TABLE dbo.OtpVerifications (
    OtpId           INT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NULL,
    Mobile          NVARCHAR(15) NULL,
    Email           NVARCHAR(150) NULL,
    OtpCode         NVARCHAR(10) NOT NULL,
    Purpose         NVARCHAR(50) NOT NULL,
    ExpiresAt       DATETIME2 NOT NULL,
    IsUsed          BIT NOT NULL DEFAULT 0,
    CreatedAt       DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Otp_User FOREIGN KEY (UserId) REFERENCES dbo.Users(UserId)
);

CREATE INDEX IX_OtpVerifications_Mobile ON dbo.OtpVerifications(Mobile);
CREATE INDEX IX_OtpVerifications_Email ON dbo.OtpVerifications(Email);

-- ============================================================
-- GRIEVANCE NUMBER SEQUENCE
-- ============================================================
IF OBJECT_ID('dbo.GrievanceNumberSequence', 'U') IS NOT NULL DROP TABLE dbo.GrievanceNumberSequence;
CREATE TABLE dbo.GrievanceNumberSequence (
    YearMonth       CHAR(6) PRIMARY KEY,
    LastNumber      INT NOT NULL DEFAULT 0
);
GO
