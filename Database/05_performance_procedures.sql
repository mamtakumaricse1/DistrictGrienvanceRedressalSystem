USE DistrictGrievancePortal;
GO

-- ============================================================
-- Enhanced Search with role-based filters (scalable pagination)
-- Run this after 02_stored_procedures.sql on existing deployments
-- ============================================================
IF OBJECT_ID('dbo.sp_SearchGrievances', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_SearchGrievances;
GO

CREATE PROCEDURE dbo.sp_SearchGrievances
    @GrievanceNumber     NVARCHAR(20) = NULL,
    @CitizenName         NVARCHAR(150) = NULL,
    @Mobile              NVARCHAR(15) = NULL,
    @DepartmentId        INT = NULL,
    @StatusId            INT = NULL,
    @CategoryId          INT = NULL,
    @DateFrom            DATETIME2 = NULL,
    @DateTo              DATETIME2 = NULL,
    @CitizenId           INT = NULL,
    @AssignedOfficerId   INT = NULL,
    @PageNumber          INT = 1,
    @PageSize            INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;

    SELECT
        g.GrievanceId,
        g.GrievanceNumber,
        g.Subject,
        g.SubmittedAt,
        u.FullName AS CitizenName,
        u.Mobile AS CitizenMobile,
        d.DepartmentName,
        c.CategoryName,
        s.StatusName,
        s.StatusCode,
        COUNT(*) OVER() AS TotalCount
    FROM dbo.Grievances g
    INNER JOIN dbo.Users u ON g.CitizenId = u.UserId
    INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
    INNER JOIN dbo.GrievanceCategories c ON g.CategoryId = c.CategoryId
    LEFT JOIN dbo.Departments d ON g.DepartmentId = d.DepartmentId
    WHERE (@GrievanceNumber IS NULL OR g.GrievanceNumber LIKE '%' + @GrievanceNumber + '%')
      AND (@CitizenName IS NULL OR u.FullName LIKE '%' + @CitizenName + '%')
      AND (@Mobile IS NULL OR u.Mobile LIKE '%' + @Mobile + '%')
      AND (@DepartmentId IS NULL OR g.DepartmentId = @DepartmentId)
      AND (@StatusId IS NULL OR g.StatusId = @StatusId)
      AND (@CategoryId IS NULL OR g.CategoryId = @CategoryId)
      AND (@DateFrom IS NULL OR g.SubmittedAt >= @DateFrom)
      AND (@DateTo IS NULL OR g.SubmittedAt <= @DateTo)
      AND (@CitizenId IS NULL OR g.CitizenId = @CitizenId)
      AND (@AssignedOfficerId IS NULL OR g.AssignedOfficerId = @AssignedOfficerId)
    ORDER BY g.SubmittedAt DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- Citizen dashboard KPIs (SQL aggregation)
IF OBJECT_ID('dbo.sp_GetCitizenDashboardKPIs', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_GetCitizenDashboardKPIs;
GO

CREATE PROCEDURE dbo.sp_GetCitizenDashboardKPIs
    @CitizenId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        COUNT(*) AS totalComplaints,
        SUM(CASE WHEN s.StatusCode NOT IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN s.StatusCode IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS resolved,
        SUM(CASE WHEN s.StatusCode = 'REOPENED' THEN 1 ELSE 0 END) AS reopened
    FROM dbo.Grievances g
    INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
    WHERE g.CitizenId = @CitizenId;
END
GO

-- Officer dashboard KPIs (SQL aggregation)
IF OBJECT_ID('dbo.sp_GetOfficerDashboardKPIs', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_GetOfficerDashboardKPIs;
GO

CREATE PROCEDURE dbo.sp_GetOfficerDashboardKPIs
    @AssignedOfficerId INT = NULL,
    @DepartmentId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        COUNT(*) AS assignedCases,
        SUM(CASE WHEN s.StatusCode NOT IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS pendingCases,
        SUM(CASE WHEN s.StatusCode IN ('RESOLVED', 'CLOSED') THEN 1 ELSE 0 END) AS resolvedCases,
        SUM(CASE WHEN g.IsEscalated = 1 THEN 1 ELSE 0 END) AS escalatedCases
    FROM dbo.Grievances g
    INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
    WHERE (@AssignedOfficerId IS NULL OR g.AssignedOfficerId = @AssignedOfficerId)
       OR (@DepartmentId IS NOT NULL AND g.DepartmentId = @DepartmentId);
END
GO
