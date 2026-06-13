import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, CircularProgress, Chip, Alert,
} from '@mui/material';
import { Add, Visibility } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { fetchGrievances } from '../../store/slices/grievanceSlice';
import StatusChip from '../../components/common/StatusChip';
import { UserRole } from '../../types';

export default function MyGrievancesPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { list, loading, pagination, error } = useAppSelector((s) => s.grievances);
  const { user } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (user?.userId) {
      dispatch(fetchGrievances({ page: 1, pageSize: 20 }));
    }
  }, [dispatch, user?.userId, user?.role]);

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight={600}>
          {user?.role === UserRole.CITIZEN
            ? 'My Grievances'
            : user?.role === UserRole.DEPARTMENT_OFFICER
              ? 'Assigned Cases'
              : 'All Grievances'}
        </Typography>
        {user?.role === UserRole.CITIZEN && (
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/submit-grievance')}>
            New Grievance
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>
      ) : (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Reference No.</TableCell>
                  <TableCell>Subject</TableCell>
                  {user?.role !== UserRole.CITIZEN && <TableCell>Citizen</TableCell>}
                  <TableCell>Category</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {list.length === 0 ? (
                  <TableRow><TableCell colSpan={8} align="center">No grievances found</TableCell></TableRow>
                ) : (
                  list.map((g) => (
                    <TableRow key={g.GrievanceId} hover>
                      <TableCell><Chip label={g.GrievanceNumber} size="small" variant="outlined" /></TableCell>
                      <TableCell>{g.Subject}</TableCell>
                      {user?.role !== UserRole.CITIZEN && <TableCell>{(g as { CitizenName?: string }).CitizenName || g.citizen?.FullName}</TableCell>}
                      <TableCell>{g.category?.CategoryName || (g as { CategoryName?: string }).CategoryName}</TableCell>
                      <TableCell>{g.department?.DepartmentName || (g as { DepartmentName?: string }).DepartmentName || '-'}</TableCell>
                      <TableCell><StatusChip status={g.status?.StatusCode || (g as { StatusCode?: string }).StatusCode} /></TableCell>
                      <TableCell>{new Date(g.SubmittedAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button size="small" startIcon={<Visibility />} onClick={() => navigate(`/grievances/${g.GrievanceId}`)}>View</Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          {pagination && (
            <Typography variant="caption" sx={{ p: 2, display: 'block' }}>
              Showing {list.length} of {pagination.total} records
            </Typography>
          )}
        </Card>
      )}
    </Box>
  );
}
