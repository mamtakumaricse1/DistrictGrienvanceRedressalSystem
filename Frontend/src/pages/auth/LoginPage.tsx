import { useState } from 'react';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { TextField, Button, Alert, Link, Box, Typography } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import AuthLayout from '../../components/layout/AuthLayout';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { loginSuccess, setLoading } from '../../store/slices/authSlice';
import { authService } from '../../services/authService';

const schema = yup.object({
  identifier: yup.string().required('Email or mobile is required'),
  password: yup.string().required('Password is required').min(6),
});

type LoginForm = yup.InferType<typeof schema>;

export default function LoginPage() {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = (location.state as { message?: string } | null)?.message;
  const dispatch = useAppDispatch();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({ resolver: yupResolver(schema) });

  const onSubmit = async (data: LoginForm) => {
    setError('');
    dispatch(setLoading(true));
    try {
      const res = await authService.login(data.identifier, data.password);
      dispatch(loginSuccess(res.data.data));
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Login failed');
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <AuthLayout title="Sign In" subtitle="Enter your email or mobile number and password">
      {successMessage && <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField fullWidth label="Email or Mobile" margin="normal" {...register('identifier')} error={!!errors.identifier} helperText={errors.identifier?.message} />
        <TextField fullWidth label="Password" type="password" margin="normal" {...register('password')} error={!!errors.password} helperText={errors.password?.message} />
        <Button fullWidth type="submit" variant="contained" size="large" startIcon={<LoginIcon />} sx={{ mt: 2 }} disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Typography variant="body2" component="span" color="text.secondary">Don't have an account? </Typography>
        <Link component={RouterLink} to="/register" fontWeight={600}>Register here</Link>
      </Box>
      <Alert severity="info" sx={{ mt: 3 }} variant="outlined">Demo: admin@dgp.gov.in / Admin@123</Alert>
    </AuthLayout>
  );
}
