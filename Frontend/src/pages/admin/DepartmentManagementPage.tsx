import { useEffect, useState } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
} from '@mui/material';
import { AddBusiness } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { adminService } from '../../services/adminService';
import { Department } from '../../types';

export default function DepartmentManagementPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm<{ departmentName: string; departmentCode: string; description?: string }>();

  const load = () => adminService.getDepartments().then((res) => setDepartments(res.data.data));
  useEffect(() => { load(); }, []);

  const onCreate = async (data: { departmentName: string; departmentCode: string; description?: string }) => {
    await adminService.createDepartment(data);
    setOpen(false);
    reset();
    load();
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" mb={3}>
        <Typography variant="h5" fontWeight={600}>Department Management</Typography>
        <Button variant="contained" startIcon={<AddBusiness />} onClick={() => setOpen(true)}>Add Department</Button>
      </Box>
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Code</TableCell><TableCell>Name</TableCell><TableCell>Description</TableCell><TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {departments.map((d) => (
                <TableRow key={d.DepartmentId}>
                  <TableCell>{d.DepartmentCode}</TableCell>
                  <TableCell>{d.DepartmentName}</TableCell>
                  <TableCell>{d.Description || '-'}</TableCell>
                  <TableCell>{d.IsActive ? 'Active' : 'Inactive'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Department</DialogTitle>
        <form onSubmit={handleSubmit(onCreate)}>
          <DialogContent>
            <TextField fullWidth label="Department Name" margin="dense" {...register('departmentName', { required: true })} />
            <TextField fullWidth label="Department Code" margin="dense" {...register('departmentCode', { required: true })} />
            <TextField fullWidth label="Description" margin="dense" multiline {...register('description')} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Create</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
