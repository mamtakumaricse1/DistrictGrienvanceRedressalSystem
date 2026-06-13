import { useEffect } from 'react';
import { Grid, Box } from '@mui/material';
import {
  Assignment, CheckCircle, Pending, Warning, People, TrendingUp, Replay,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { fetchDashboard } from '../store/slices/dashboardSlice';
import KPICard from '../components/common/KPICard';
import DashboardCharts from '../components/charts/DashboardCharts';
import PageHeader from '../components/common/PageHeader';
import LoadingState from '../components/common/LoadingState';
import { UserRole } from '../types';
import { PORTAL_WELCOME } from '../constants/branding';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const { kpis, charts, loading } = useAppSelector((s) => s.dashboard);

  useEffect(() => { dispatch(fetchDashboard()); }, [dispatch]);

  if (loading) return <LoadingState message="Loading dashboard..." />;

  const renderCitizenKPIs = () => (
    <>
      <Grid item xs={12} sm={6} md={3}><KPICard title="Total Complaints" value={kpis?.totalComplaints ?? 0} icon={<Assignment />} /></Grid>
      <Grid item xs={12} sm={6} md={3}><KPICard title="Pending" value={kpis?.pending ?? 0} icon={<Pending />} color="warning.main" /></Grid>
      <Grid item xs={12} sm={6} md={3}><KPICard title="Resolved" value={kpis?.resolved ?? 0} icon={<CheckCircle />} color="success.main" /></Grid>
      <Grid item xs={12} sm={6} md={3}><KPICard title="Reopened" value={kpis?.reopened ?? 0} icon={<Replay />} color="error.main" /></Grid>
    </>
  );

  const renderOfficerKPIs = () => (
    <>
      <Grid item xs={12} sm={6} md={3}><KPICard title="Assigned Cases" value={kpis?.assignedCases ?? 0} icon={<Assignment />} /></Grid>
      <Grid item xs={12} sm={6} md={3}><KPICard title="Pending Cases" value={kpis?.pendingCases ?? 0} icon={<Pending />} color="warning.main" /></Grid>
      <Grid item xs={12} sm={6} md={3}><KPICard title="Resolved Cases" value={kpis?.resolvedCases ?? 0} icon={<CheckCircle />} color="success.main" /></Grid>
      <Grid item xs={12} sm={6} md={3}><KPICard title="Escalated Cases" value={kpis?.escalatedCases ?? 0} icon={<Warning />} color="error.main" /></Grid>
    </>
  );

  const renderAdminKPIs = () => (
    <>
      <Grid item xs={12} sm={6} md={2.4}><KPICard title="Total Grievances" value={kpis?.totalGrievances ?? 0} icon={<Assignment />} /></Grid>
      <Grid item xs={12} sm={6} md={2.4}><KPICard title="Active Users" value={kpis?.activeUsers ?? 0} icon={<People />} color="info.main" /></Grid>
      <Grid item xs={12} sm={6} md={2.4}><KPICard title="Pending Cases" value={kpis?.pendingCases ?? 0} icon={<Pending />} color="warning.main" /></Grid>
      <Grid item xs={12} sm={6} md={2.4}><KPICard title="Resolved Cases" value={kpis?.resolvedCases ?? 0} icon={<CheckCircle />} color="success.main" /></Grid>
      <Grid item xs={12} sm={6} md={2.4}><KPICard title="SLA Breaches" value={kpis?.slaBreaches ?? 0} icon={<TrendingUp />} color="error.main" /></Grid>
    </>
  );

  return (
    <Box>
      <PageHeader
        title={PORTAL_WELCOME}
        subtitle={`Hello, ${user?.fullName} — ${user?.role?.replace(/_/g, ' ')} Dashboard`}
      />

      <Grid container spacing={3}>
        {user?.role === UserRole.CITIZEN && renderCitizenKPIs()}
        {(user?.role === UserRole.DEPARTMENT_OFFICER || user?.role === UserRole.NODAL_OFFICER) && renderOfficerKPIs()}
        {user?.role === UserRole.DISTRICT_ADMIN && renderAdminKPIs()}
      </Grid>

      <DashboardCharts charts={charts} role={user?.role || ''} />
    </Box>
  );
}
