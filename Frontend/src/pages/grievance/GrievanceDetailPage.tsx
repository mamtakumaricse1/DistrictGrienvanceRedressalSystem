import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Grid, Divider, Button, TextField, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, Rating, MenuItem,
} from '@mui/material';
import { Download, Replay, Send } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { fetchGrievanceById } from '../../store/slices/grievanceSlice';
import { grievanceService } from '../../services/grievanceService';
import StatusChip from '../../components/common/StatusChip';
import { UserRole } from '../../types';

export default function GrievanceDetailPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const { current: grievance } = useAppSelector((s) => s.grievances);
  const { user } = useAppSelector((s) => s.auth);
  const [comment, setComment] = useState('');
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [rating, setRating] = useState(3);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [statusUpdate, setStatusUpdate] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (id) dispatch(fetchGrievanceById(parseInt(id, 10)));
  }, [id, dispatch]);

  const handleAddComment = async () => {
    if (!comment.trim() || !id) return;
    await grievanceService.addComment(parseInt(id, 10), comment);
    setComment('');
    dispatch(fetchGrievanceById(parseInt(id, 10)));
  };

  const handleStatusUpdate = async () => {
    if (!statusUpdate || !id) return;
    await grievanceService.updateStatus(parseInt(id, 10), statusUpdate, comment);
    setStatusUpdate('');
    setComment('');
    dispatch(fetchGrievanceById(parseInt(id, 10)));
    setMessage('Status updated successfully');
  };

  const handleFeedback = async (isSatisfied: boolean) => {
    if (!id) return;
    await grievanceService.submitFeedback(parseInt(id, 10), { rating, comments: feedbackComment, isSatisfied });
    setFeedbackOpen(false);
    dispatch(fetchGrievanceById(parseInt(id, 10)));
    setMessage('Thank you for your feedback');
  };

  const handleReopen = async () => {
    if (!id) return;
    await grievanceService.reopen(parseInt(id, 10), reopenReason);
    setReopenOpen(false);
    dispatch(fetchGrievanceById(parseInt(id, 10)));
  };

  const handleDownloadAcknowledgement = async () => {
    if (!id) return;
    try {
      const res = await grievanceService.getAcknowledgement(parseInt(id, 10));
      const data = res.data.data as {
        grievanceNumber: string;
        subject: string;
        submittedAt: string;
        message: string;
      };
      const content = [
        'TIRAP DISTRICT GRIEVANCE REDRESSAL PORTAL',
        'Acknowledgement Receipt',
        '========================',
        '',
        `Reference Number: ${data.grievanceNumber}`,
        `Subject: ${data.subject}`,
        `Submitted On: ${new Date(data.submittedAt).toLocaleString()}`,
        '',
        data.message,
        '',
        'Please keep this reference number for tracking your grievance.',
      ].join('\n');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Acknowledgement-${data.grievanceNumber}.txt`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage('Failed to download acknowledgement');
    }
  };

  if (!grievance) return <Typography>Loading...</Typography>;

  const isOfficer = user?.role !== UserRole.CITIZEN;
  const isCitizen = user?.role === UserRole.CITIZEN;
  const isResolved = grievance.status?.StatusCode === 'RESOLVED';

  return (
    <Box>
      {message && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight={600}>{grievance.GrievanceNumber}</Typography>
        <StatusChip status={grievance.status?.StatusCode} />
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>{grievance.Subject}</Typography>
              <Typography variant="body1" paragraph>{grievance.Description}</Typography>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Category</Typography><Typography>{grievance.category?.CategoryName}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Department</Typography><Typography>{grievance.department?.DepartmentName || 'Not assigned'}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Submitted</Typography><Typography>{new Date(grievance.SubmittedAt).toLocaleString()}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Location</Typography><Typography>{(grievance as { Location?: string }).Location || '-'}</Typography></Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Comments & Remarks</Typography>
              <Box display="flex" gap={1} mb={2}>
                <TextField fullWidth size="small" placeholder="Add a comment..." value={comment} onChange={(e) => setComment(e.target.value)} />
                <Button variant="contained" onClick={handleAddComment} startIcon={<Send />}>Send</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Actions</Typography>
              {isCitizen && (
                <>
                  <Button fullWidth variant="outlined" startIcon={<Download />} sx={{ mb: 1 }} onClick={handleDownloadAcknowledgement}>
                    Download Acknowledgement
                  </Button>
                  {isResolved && (
                    <>
                      <Button fullWidth variant="contained" color="success" sx={{ mb: 1 }} onClick={() => setFeedbackOpen(true)}>Submit Feedback</Button>
                      <Button fullWidth variant="outlined" color="warning" startIcon={<Replay />} onClick={() => setReopenOpen(true)}>Reopen Grievance</Button>
                    </>
                  )}
                </>
              )}
              {isOfficer && (
                <>
                  <TextField fullWidth select size="small" label="Update Status" value={statusUpdate} onChange={(e) => setStatusUpdate(e.target.value)} sx={{ mb: 2 }}>
                    <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                    <MenuItem value="INFO_REQUIRED">Info Required</MenuItem>
                    <MenuItem value="ACTION_TAKEN">Action Taken</MenuItem>
                    <MenuItem value="RESOLVED">Resolved</MenuItem>
                  </TextField>
                  <Button fullWidth variant="contained" onClick={handleStatusUpdate} disabled={!statusUpdate}>Update Status</Button>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={feedbackOpen} onClose={() => setFeedbackOpen(false)}>
        <DialogTitle>Submit Feedback</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>Rate your experience</Typography>
          <Rating value={rating} onChange={(_, v) => setRating(v || 3)} sx={{ mb: 2 }} />
          <TextField fullWidth multiline rows={3} label="Comments" value={feedbackComment} onChange={(e) => setFeedbackComment(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => handleFeedback(false)} color="warning">Not Satisfied - Reopen</Button>
          <Button onClick={() => handleFeedback(true)} variant="contained" color="success">Satisfied - Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={reopenOpen} onClose={() => setReopenOpen(false)}>
        <DialogTitle>Reopen Grievance</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline rows={3} label="Reason for reopening" value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReopenOpen(false)}>Cancel</Button>
          <Button onClick={handleReopen} variant="contained" color="warning">Reopen</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
