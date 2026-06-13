import { Grid, Card, CardContent, Typography } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import { BarChart } from '@mui/x-charts/BarChart';
import { LineChart } from '@mui/x-charts/LineChart';
import { ChartData } from '../../types';

interface DashboardChartsProps {
  charts: ChartData | null;
  role: string;
}

export default function DashboardCharts({ charts, role }: DashboardChartsProps) {
  if (!charts) return null;

  const statusData = charts.statusDistribution.map((s, i) => ({ id: i, value: s.value, label: s.name }));
  const monthlyLabels = charts.monthlyTrends.map((m) => m.YearMonth);
  const monthlySubmitted = charts.monthlyTrends.map((m) => m.TotalSubmitted);
  const monthlyResolved = charts.monthlyTrends.map((m) => m.TotalResolved);

  return (
    <Grid container spacing={3} sx={{ mt: 1 }}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Status Distribution</Typography>
            {statusData.length > 0 ? (
              <PieChart series={[{ data: statusData, innerRadius: 40 }]} height={280} />
            ) : (
              <Typography color="text.secondary">No data available</Typography>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Monthly Complaints</Typography>
            {monthlyLabels.length > 0 ? (
              <LineChart
                xAxis={[{ data: monthlyLabels, scaleType: 'band' }]}
                series={[
                  { data: monthlySubmitted, label: 'Submitted', color: '#1a5276' },
                  { data: monthlyResolved, label: 'Resolved', color: '#27ae60' },
                ]}
                height={280}
              />
            ) : (
              <Typography color="text.secondary">No data available</Typography>
            )}
          </CardContent>
        </Card>
      </Grid>

      {(role === 'DISTRICT_ADMIN' || role === 'NODAL_OFFICER') && (
        <>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Department-wise Complaints</Typography>
                {charts.departmentSummary.length > 0 ? (
                  <BarChart
                    xAxis={[{ data: charts.departmentSummary.map((d) => d.DepartmentName), scaleType: 'band' }]}
                    series={[
                      { data: charts.departmentSummary.map((d) => d.PendingGrievances), label: 'Pending', color: '#e67e22' },
                      { data: charts.departmentSummary.map((d) => d.ResolvedGrievances), label: 'Resolved', color: '#27ae60' },
                    ]}
                    height={300}
                  />
                ) : (
                  <Typography color="text.secondary">No data available</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Category Analysis</Typography>
                {charts.categoryAnalysis.length > 0 ? (
                  <BarChart
                    xAxis={[{ data: charts.categoryAnalysis.map((c) => c.CategoryName), scaleType: 'band' }]}
                    series={[{ data: charts.categoryAnalysis.map((c) => c.TotalGrievances), label: 'Total', color: '#2e86c1' }]}
                    height={300}
                  />
                ) : (
                  <Typography color="text.secondary">No data available</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </>
      )}
    </Grid>
  );
}
