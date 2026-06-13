import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box, Card, CardContent, TextField, Button, Typography, Alert, MenuItem, Grid,
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { grievanceService } from '../../services/grievanceService';
import { adminService } from '../../services/adminService';
import { Category } from '../../types';

const schema = yup.object({
  subject: yup.string().required('Subject is required').min(10, 'Minimum 10 characters'),
  description: yup.string().required('Description is required').min(30, 'Minimum 30 characters'),
  categoryId: yup.number().required('Category is required').positive(),
  location: yup.string(),
});

type GrievanceForm = yup.InferType<typeof schema>;

export default function SubmitGrievancePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<GrievanceForm>({ resolver: yupResolver(schema) });

  useEffect(() => {
    adminService.getCategories().then((res) => setCategories(res.data.data));
  }, []);

  const onSubmit = async (data: GrievanceForm) => {
    setError('');
    try {
      const res = await grievanceService.submit(data);
      const grievanceId = res.data.data.GrievanceId;
      for (const file of files) {
        await grievanceService.uploadAttachment(grievanceId, file);
      }
      const grievanceNumber = res.data.data.GrievanceNumber;
      setSuccess(`Grievance submitted successfully! Reference: ${grievanceNumber}`);
      setTimeout(() => navigate(`/grievances/${grievanceId}`, { state: { grievanceNumber } }), 2000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to submit grievance');
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom fontWeight={600}>Submit Grievance</Typography>
      <Card>
        <CardContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth label="Subject" {...register('subject')} error={!!errors.subject} helperText={errors.subject?.message} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Description" multiline rows={5} {...register('description')} error={!!errors.description} helperText={errors.description?.message} />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth select label="Category" {...register('categoryId')} error={!!errors.categoryId} helperText={errors.categoryId?.message} defaultValue="">
                  <MenuItem value="">Select Category</MenuItem>
                  {categories.map((c) => <MenuItem key={c.CategoryId} value={c.CategoryId}>{c.CategoryName}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth label="Location (Optional)" {...register('location')} />
              </Grid>
              <Grid item xs={12}>
                <Button variant="outlined" component="label" startIcon={<CloudUpload />}>
                  Upload Documents (PDF, JPG, PNG)
                  <input type="file" hidden multiple accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
                </Button>
                {files.length > 0 && <Typography variant="caption" sx={{ ml: 2 }}>{files.length} file(s) selected</Typography>}
              </Grid>
              <Grid item xs={12}>
                <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Grievance'}
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
