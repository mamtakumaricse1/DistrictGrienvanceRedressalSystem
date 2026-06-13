USE DistrictGrievancePortal;
GO

-- ============================================================
-- Department-wise Grievance Summary
-- ============================================================
IF OBJECT_ID('dbo.vw_DepartmentGrievanceSummary', 'V') IS NOT NULL
    DROP VIEW dbo.vw_DepartmentGrievanceSummary;
GO

CREATE VIEW dbo.vw_DepartmentGrievanceSummary
AS
SELECT
    d.DepartmentId,
    d.DepartmentName,
    COUNT(g.GrievanceId) AS TotalGrievances,
    SUM(CASE WHEN s.StatusCode NOT IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS PendingGrievances,
    SUM(CASE WHEN s.StatusCode IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS ResolvedGrievances,
    AVG(CASE WHEN g.ResolvedAt IS NOT NULL
        THEN CAST(DATEDIFF(HOUR, g.SubmittedAt, g.ResolvedAt) AS FLOAT) / 24.0
        ELSE NULL END) AS AvgResolutionDays
FROM dbo.Departments d
LEFT JOIN dbo.Grievances g ON d.DepartmentId = g.DepartmentId
LEFT JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
WHERE d.IsActive = 1
GROUP BY d.DepartmentId, d.DepartmentName;
GO

-- ============================================================
-- Monthly Grievance Trends
-- ============================================================
IF OBJECT_ID('dbo.vw_MonthlyGrievanceTrends', 'V') IS NOT NULL
    DROP VIEW dbo.vw_MonthlyGrievanceTrends;
GO

CREATE VIEW dbo.vw_MonthlyGrievanceTrends
AS
SELECT
    YEAR(g.SubmittedAt) AS [Year],
    MONTH(g.SubmittedAt) AS [Month],
    FORMAT(g.SubmittedAt, 'yyyy-MM') AS YearMonth,
    COUNT(*) AS TotalSubmitted,
    SUM(CASE WHEN s.StatusCode IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS TotalResolved
FROM dbo.Grievances g
INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
GROUP BY YEAR(g.SubmittedAt), MONTH(g.SubmittedAt), FORMAT(g.SubmittedAt, 'yyyy-MM');
GO

-- ============================================================
-- Category Analysis
-- ============================================================
IF OBJECT_ID('dbo.vw_CategoryAnalysis', 'V') IS NOT NULL
    DROP VIEW dbo.vw_CategoryAnalysis;
GO

CREATE VIEW dbo.vw_CategoryAnalysis
AS
SELECT
    c.CategoryId,
    c.CategoryName,
    COUNT(g.GrievanceId) AS TotalGrievances,
    SUM(CASE WHEN s.StatusCode NOT IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS Pending,
    SUM(CASE WHEN s.StatusCode IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS Resolved
FROM dbo.GrievanceCategories c
LEFT JOIN dbo.Grievances g ON c.CategoryId = g.CategoryId
LEFT JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
WHERE c.IsActive = 1
GROUP BY c.CategoryId, c.CategoryName;
GO

-- ============================================================
-- SLA Breach Report
-- ============================================================
IF OBJECT_ID('dbo.vw_SLABreachReport', 'V') IS NOT NULL
    DROP VIEW dbo.vw_SLABreachReport;
GO

CREATE VIEW dbo.vw_SLABreachReport
AS
SELECT
    g.GrievanceId,
    g.GrievanceNumber,
    g.Subject,
    u.FullName AS CitizenName,
    d.DepartmentName,
    s.StatusName,
    g.SubmittedAt,
    g.DueDate,
    DATEDIFF(DAY, g.DueDate, GETUTCDATE()) AS DaysOverdue
FROM dbo.Grievances g
INNER JOIN dbo.Users u ON g.CitizenId = u.UserId
INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
LEFT JOIN dbo.Departments d ON g.DepartmentId = d.DepartmentId
WHERE g.DueDate < GETUTCDATE()
  AND g.ResolvedAt IS NULL
  AND s.StatusCode NOT IN ('CLOSED');
GO

-- ============================================================
-- Citizen Feedback Report
-- ============================================================
IF OBJECT_ID('dbo.vw_CitizenFeedbackReport', 'V') IS NOT NULL
    DROP VIEW dbo.vw_CitizenFeedbackReport;
GO

CREATE VIEW dbo.vw_CitizenFeedbackReport
AS
SELECT
    f.FeedbackId,
    g.GrievanceNumber,
    u.FullName AS CitizenName,
    d.DepartmentName,
    c.CategoryName,
    f.Rating,
    f.IsSatisfied,
    f.Comments,
    f.SubmittedAt
FROM dbo.Feedback f
INNER JOIN dbo.Grievances g ON f.GrievanceId = g.GrievanceId
INNER JOIN dbo.Users u ON f.CitizenId = u.UserId
LEFT JOIN dbo.Departments d ON g.DepartmentId = d.DepartmentId
INNER JOIN dbo.GrievanceCategories c ON g.CategoryId = c.CategoryId;
GO

-- ============================================================
-- Resolution Time Analysis
-- ============================================================
IF OBJECT_ID('dbo.vw_ResolutionTimeAnalysis', 'V') IS NOT NULL
    DROP VIEW dbo.vw_ResolutionTimeAnalysis;
GO

CREATE VIEW dbo.vw_ResolutionTimeAnalysis
AS
SELECT
    d.DepartmentId,
    d.DepartmentName,
    c.CategoryName,
    COUNT(g.GrievanceId) AS ResolvedCount,
    AVG(CAST(DATEDIFF(HOUR, g.SubmittedAt, g.ResolvedAt) AS FLOAT) / 24.0) AS AvgResolutionDays,
    MIN(CAST(DATEDIFF(HOUR, g.SubmittedAt, g.ResolvedAt) AS FLOAT) / 24.0) AS MinResolutionDays,
    MAX(CAST(DATEDIFF(HOUR, g.SubmittedAt, g.ResolvedAt) AS FLOAT) / 24.0) AS MaxResolutionDays
FROM dbo.Grievances g
INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
LEFT JOIN dbo.Departments d ON g.DepartmentId = d.DepartmentId
INNER JOIN dbo.GrievanceCategories c ON g.CategoryId = c.CategoryId
WHERE g.ResolvedAt IS NOT NULL
  AND s.StatusCode IN ('RESOLVED', 'CLOSED')
GROUP BY d.DepartmentId, d.DepartmentName, c.CategoryName;
GO
