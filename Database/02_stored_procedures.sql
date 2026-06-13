USE DistrictGrievancePortal;
GO

-- ============================================================
-- Generate Grievance Number: DGP-YYYYMM-000001
-- ============================================================
IF OBJECT_ID('dbo.sp_GenerateGrievanceNumber', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_GenerateGrievanceNumber;
GO

CREATE PROCEDURE dbo.sp_GenerateGrievanceNumber
    @GrievanceNumber NVARCHAR(20) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @YearMonth CHAR(6) = FORMAT(GETUTCDATE(), 'yyyyMM');
    DECLARE @NextNumber INT;

    BEGIN TRANSACTION;
    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM dbo.GrievanceNumberSequence WHERE YearMonth = @YearMonth)
        BEGIN
            INSERT INTO dbo.GrievanceNumberSequence (YearMonth, LastNumber) VALUES (@YearMonth, 1);
            SET @NextNumber = 1;
        END
        ELSE
        BEGIN
            UPDATE dbo.GrievanceNumberSequence
            SET LastNumber = LastNumber + 1
            WHERE YearMonth = @YearMonth;
            SELECT @NextNumber = LastNumber FROM dbo.GrievanceNumberSequence WHERE YearMonth = @YearMonth;
        END

        SET @GrievanceNumber = 'DGP-' + @YearMonth + '-' + RIGHT('000000' + CAST(@NextNumber AS VARCHAR(6)), 6);
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- ============================================================
-- Get Dashboard KPIs for Admin
-- ============================================================
IF OBJECT_ID('dbo.sp_GetAdminDashboardKPIs', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_GetAdminDashboardKPIs;
GO

CREATE PROCEDURE dbo.sp_GetAdminDashboardKPIs
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        (SELECT COUNT(*) FROM dbo.Grievances) AS TotalGrievances,
        (SELECT COUNT(*) FROM dbo.Users WHERE IsActive = 1) AS ActiveUsers,
        (SELECT COUNT(*) FROM dbo.Grievances g
         INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
         WHERE s.StatusCode NOT IN ('RESOLVED', 'CLOSED')) AS PendingCases,
        (SELECT COUNT(*) FROM dbo.Grievances g
         INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
         WHERE s.StatusCode IN ('RESOLVED', 'CLOSED')) AS ResolvedCases,
        (SELECT COUNT(*) FROM dbo.Grievances
         WHERE DueDate < GETUTCDATE() AND ResolvedAt IS NULL) AS SLABreaches;
END
GO

-- ============================================================
-- Get Pending Escalations
-- ============================================================
IF OBJECT_ID('dbo.sp_GetPendingEscalations', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_GetPendingEscalations;
GO

CREATE PROCEDURE dbo.sp_GetPendingEscalations
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        g.GrievanceId,
        g.GrievanceNumber,
        g.Subject,
        g.SubmittedAt,
        DATEDIFF(DAY, g.SubmittedAt, GETUTCDATE()) AS DaysPending,
        s.StatusName,
        d.DepartmentName,
        CASE
            WHEN DATEDIFF(DAY, g.SubmittedAt, GETUTCDATE()) >= 15 THEN 'ADMIN'
            WHEN DATEDIFF(DAY, g.SubmittedAt, GETUTCDATE()) >= 7 THEN 'NODAL'
            WHEN DATEDIFF(DAY, g.SubmittedAt, GETUTCDATE()) >= 3 THEN 'REMINDER'
            ELSE 'NONE'
        END AS EscalationAction
    FROM dbo.Grievances g
    INNER JOIN dbo.GrievanceStatus s ON g.StatusId = s.StatusId
    LEFT JOIN dbo.Departments d ON g.DepartmentId = d.DepartmentId
    WHERE s.StatusCode NOT IN ('RESOLVED', 'CLOSED')
      AND DATEDIFF(DAY, g.SubmittedAt, GETUTCDATE()) >= 3
    ORDER BY DaysPending DESC;
END
GO

-- ============================================================
-- Search Grievances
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
