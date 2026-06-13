import { useEffect, useState } from 'react';
import {
  Box, Typography, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Chip, Alert,
} from '@mui/material';
import { PersonAdd, LockReset } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { adminService } from '../../services/adminService';

interface UserRow {
  UserId: number;
  FullName: string;
  Email: string;
  Mobile: string;
  IsActive: boolean;
  role?: { RoleName: string };
  department?: { DepartmentName: string };
}

const STAFF_ROLES = ['DEPARTMENT_OFFICER', 'NODAL_OFFICER', 'DISTRICT_ADMIN'];

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [open, setOpen] = useState(false);
  const [resetUser, setResetUser] = useState<UserRow | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState<{ DepartmentId: number; DepartmentName: string }[]>([]);
  const { register, handleSubmit, reset, watch } = useForm({
    defaultValues: { roleName: 'DEPARTMENT_OFFICER' },
  });
  const selectedRole = watch('roleName');

  const loadUsers = () => {
    adminService.getUsers({ pageSize: 100 }).then((res) => {
      const all = res.data.data as UserRow[];
      setUsers(all.filter((u) => STAFF_ROLES.includes(u.role?.RoleName || '')));
    });
  };

  useEffect(() => {
    loadUsers();
    adminService.getDepartments().then((res) => setDepartments(res.data.data));
  }, []);

  const onCreate = async (data: Record<string, string>) => {
    setError('');
    try {
      await adminService.createOfficer({
        fullName: data.fullName,
        email: data.email,
        mobile: data.mobile,
        password: data.password,
        roleName: data.roleName,
        departmentId: data.departmentId ? parseInt(data.departmentId, 10) : undefined,
      });
      setOpen(false);
      reset({ roleName: 'DEPARTMENT_OFFICER' });
      setMessage(`Staff user created: ${data.email}`);
      loadUsers();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to create user');
    }
  };

  const onResetPassword = async () => {
    if (!resetUser || !newPassword) return;
    setError('');
    try {
      await adminService.resetStaffPassword(resetUser.UserId, newPassword);
      setMessage(`Password reset for ${resetUser.Email}`);
      setResetUser(null);
      setNewPassword('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to reset password');
    }
  };

  const toggleActive = async (user: UserRow) => {
    try {
      await adminService.updateUser(user.UserId, { isActive: !user.IsActive });
      setMessage(`${user.FullName} is now ${user.IsActive ? 'inactive' : 'active'}`);
      loadUsers();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to update user');
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={600}>Staff User Management</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Create login accounts for Department Officers, Nodal Officers, and Admins. Citizens register themselves on the public Register page.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<PersonAdd />} onClick={() => setOpen(true)}>
          Create Staff User
        </Button>
      </Box>

      {message && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Mobile</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center">No staff users found</TableCell></TableRow>
              ) : (
                users.map((u) => (
                  <TableRow key={u.UserId}>
                    <TableCell>{u.FullName}</TableCell>
                    <TableCell>{u.Email}</TableCell>
                    <TableCell>{u.Mobile}</TableCell>
                    <TableCell><Chip label={u.role?.RoleName?.replace(/_/g, ' ')} size="small" /></TableCell>
                    <TableCell>{u.department?.DepartmentName || '-'}</TableCell>
                    <TableCell>
                      <Chip label={u.IsActive ? 'Active' : 'Inactive'} color={u.IsActive ? 'success' : 'default'} size="small" />
                    </TableCell>
                    <TableCell>
                      <Button size="small" startIcon={<LockReset />} onClick={() => setResetUser(u)} sx={{ mr: 1 }}>
                        Reset Password
                      </Button>
                      <Button size="small" color={u.IsActive ? 'warning' : 'success'} onClick={() => toggleActive(u)}>
                        {u.IsActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Staff User</DialogTitle>
        <form onSubmit={handleSubmit(onCreate)}>
          <DialogContent>
            <TextField fullWidth label="Full Name" margin="dense" {...register('fullName', { required: true })} />
            <TextField fullWidth label="Email (login ID)" margin="dense" {...register('email', { required: true })} />
            <TextField fullWidth label="Mobile (login ID)" margin="dense" helperText="10-digit Indian mobile" {...register('mobile', { required: true })} />
            <TextField fullWidth label="Password" type="password" margin="dense" helperText="Minimum 8 characters" {...register('password', { required: true, minLength: 8 })} />
            <TextField fullWidth select label="Role" margin="dense" {...register('roleName')}>
              <MenuItem value="DEPARTMENT_OFFICER">Department Officer</MenuItem>
              <MenuItem value="NODAL_OFFICER">Nodal Officer</MenuItem>
              <MenuItem value="DISTRICT_ADMIN">District Admin</MenuItem>
            </TextField>
            {selectedRole === 'DEPARTMENT_OFFICER' && (
              <TextField fullWidth select label="Department" margin="dense" defaultValue="" {...register('departmentId', { required: true })}>
                <MenuItem value="">Select Department</MenuItem>
                {departments.map((d) => <MenuItem key={d.DepartmentId} value={d.DepartmentId}>{d.DepartmentName}</MenuItem>)}
              </TextField>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Create User</Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={!!resetUser} onClose={() => setResetUser(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Reset Password</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>Set a new password for <strong>{resetUser?.Email}</strong></Typography>
          <TextField
            fullWidth
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            helperText="Minimum 8 characters"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetUser(null)}>Cancel</Button>
          <Button variant="contained" onClick={onResetPassword} disabled={newPassword.length < 8}>Save Password</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
