import { Box, Typography, Card, CardContent, Grid, Button } from '@mui/material';
import { PictureAsPdf, TableChart } from '@mui/icons-material';
import api from '../services/api';

const reports = [
  { type: 'daily', title: 'Daily Report', description: 'Grievances submitted in the last 24 hours' },
  { type: 'weekly', title: 'Weekly Report', description: 'Weekly grievance summary' },
  { type: 'monthly', title: 'Monthly Report', description: 'Monthly trends and statistics' },
  { type: 'department', title: 'Department Wise Report', description: 'Performance by department' },
  { type: 'sla-breach', title: 'SLA Breach Report', description: 'Cases exceeding SLA deadlines' },
  { type: 'feedback', title: 'Citizen Feedback Report', description: 'Citizen satisfaction ratings' },
];

export default function ReportsPage() {
  const download = async (type: string, format: 'pdf' | 'excel') => {
    const response = await api.get(`/reports/${type}/${format}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DGP_${type}_report.${format === 'pdf' ? 'pdf' : 'xlsx'}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom fontWeight={600}>Reports</Typography>
      <Grid container spacing={3}>
        {reports.map((report) => (
          <Grid item xs={12} sm={6} md={4} key={report.type}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>{report.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{report.description}</Typography>
                <Box display="flex" gap={1}>
                  <Button size="small" variant="outlined" startIcon={<PictureAsPdf />} onClick={() => download(report.type, 'pdf')}>PDF</Button>
                  <Button size="small" variant="outlined" startIcon={<TableChart />} onClick={() => download(report.type, 'excel')}>Excel</Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
