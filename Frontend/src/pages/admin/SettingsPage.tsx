import { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, TextField, Button, Divider, Alert,
} from '@mui/material';
import { adminService } from '../../services/adminService';

interface SLAConfig {
  SLAConfigId: number;
  ReminderDays: number;
  EscalationNodalDays: number;
  EscalationAdminDays: number;
  ResolutionDays: number;
}

export default function SettingsPage() {
  const [sla, setSla] = useState<SLAConfig | null>(null);
  const [message, setMessage] = useState('');
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    adminService.getSLAConfig().then((res) => {
      if (res.data.data?.length > 0) setSla(res.data.data[0]);
    });
  }, []);

  const saveSLA = async () => {
    if (!sla) return;
    await adminService.updateSLAConfig(sla.SLAConfigId, {
      reminderDays: sla.ReminderDays,
      escalationNodalDays: sla.EscalationNodalDays,
      escalationAdminDays: sla.EscalationAdminDays,
      resolutionDays: sla.ResolutionDays,
    });
    setMessage('SLA configuration updated');
  };

  const addCategory = async () => {
    if (!newCategory.trim()) return;
    await adminService.createCategory({ categoryName: newCategory });
    setNewCategory('');
    setMessage('Category added successfully');
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom fontWeight={600}>Settings</Typography>
      {message && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>SLA Configuration</Typography>
              {sla && (
                <>
                  <TextField fullWidth label="Reminder Days" type="number" margin="dense"
                    value={sla.ReminderDays} onChange={(e) => setSla({ ...sla, ReminderDays: parseInt(e.target.value) })} />
                  <TextField fullWidth label="Escalate to Nodal (Days)" type="number" margin="dense"
                    value={sla.EscalationNodalDays} onChange={(e) => setSla({ ...sla, EscalationNodalDays: parseInt(e.target.value) })} />
                  <TextField fullWidth label="Escalate to Admin (Days)" type="number" margin="dense"
                    value={sla.EscalationAdminDays} onChange={(e) => setSla({ ...sla, EscalationAdminDays: parseInt(e.target.value) })} />
                  <TextField fullWidth label="Resolution Days" type="number" margin="dense"
                    value={sla.ResolutionDays} onChange={(e) => setSla({ ...sla, ResolutionDays: parseInt(e.target.value) })} />
                  <Button variant="contained" onClick={saveSLA} sx={{ mt: 2 }}>Save SLA Settings</Button>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Add Grievance Category</Typography>
              <TextField fullWidth label="Category Name" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} margin="dense" />
              <Button variant="contained" onClick={addCategory} sx={{ mt: 2 }}>Add Category</Button>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                Escalation Rules: 3 days → Reminder | 7 days → Nodal Officer | 15 days → District Administrator
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
