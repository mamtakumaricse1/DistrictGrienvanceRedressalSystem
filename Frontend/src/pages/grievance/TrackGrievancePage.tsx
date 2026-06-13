import { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography, Alert, Stepper, Step, StepLabel, StepContent,
} from '@mui/material';
import { Search } from '@mui/icons-material';
import { grievanceService } from '../../services/grievanceService';
import { Grievance } from '../../types';
import StatusChip from '../../components/common/StatusChip';

const workflowSteps = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS', 'ACTION_TAKEN', 'RESOLVED', 'CLOSED'];

export default function TrackGrievancePage() {
  const [number, setNumber] = useState('');
  const [grievance, setGrievance] = useState<Grievance | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async () => {
    if (!number.trim()) return;
    setError('');
    setLoading(true);
    try {
      const ref = number.trim().toUpperCase();
      const res = await grievanceService.track(ref);
      setGrievance(res.data.data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Grievance not found. Please check the reference number (e.g. DGP-202606-000001).');
      setGrievance(null);
    } finally {
      setLoading(false);
    }
  };

  const activeStep = grievance?.status?.StatusCode
    ? workflowSteps.indexOf(grievance.status.StatusCode)
    : 0;

  return (
    <Box>
      <Typography variant="h5" gutterBottom fontWeight={600}>Track Grievance</Typography>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" gap={2}>
            <TextField
              fullWidth label="Grievance Reference Number" placeholder="DGP-202606-000001"
              value={number} onChange={(e) => setNumber(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
            />
            <Button variant="contained" onClick={handleTrack} disabled={loading} startIcon={<Search />} sx={{ minWidth: 120 }}>
              Track
            </Button>
          </Box>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {grievance && (
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">{grievance.GrievanceNumber}</Typography>
              <StatusChip status={grievance.status?.StatusCode} />
            </Box>
            <Typography variant="subtitle1" gutterBottom>{grievance.Subject}</Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Category: {grievance.category?.CategoryName} | Department: {grievance.department?.DepartmentName || 'Not assigned'}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Submitted: {new Date(grievance.SubmittedAt).toLocaleDateString()}
            </Typography>

            <Typography variant="h6" gutterBottom>Progress</Typography>
            <Stepper activeStep={activeStep >= 0 ? activeStep : 0} orientation="vertical">
              {workflowSteps.map((step) => (
                <Step key={step} completed={workflowSteps.indexOf(step) <= activeStep}>
                  <StepLabel>{step.replace(/_/g, ' ')}</StepLabel>
                  <StepContent />
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
