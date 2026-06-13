import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { TextField, Button, Alert, Link, Box } from '@mui/material';
import AuthLayout from '../../components/layout/AuthLayout';
import { authService } from '../../services/authService';

const schema = yup.object({
  fullName: yup.string().required('Full name is required').min(3),
  email: yup.string().email('Invalid email').required('Email is required'),
  mobile: yup.string().required('Mobile is required').matches(/^[6-9]\d{9}$/, 'Invalid mobile number'),
  password: yup.string().required('Password is required').min(8, 'Minimum 8 characters'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Passwords must match'),
});

type RegisterForm = yup.InferType<typeof schema>;

export default function RegisterPage() {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterForm>({ resolver: yupResolver(schema) });

  const onSubmit = async (data: RegisterForm) => {
    setError('');
    try {
      await authService.register({
        fullName: data.fullName,
        email: data.email,
        mobile: data.mobile,
        password: data.password,
      });
      navigate('/login', { state: { message: 'Registration successful. Please sign in.' } });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Registration failed');
    }
  };

  return (
    <AuthLayout title="Citizen Registration" subtitle="Create your account to submit grievances online">
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField fullWidth label="Full Name" margin="normal" {...register('fullName')} error={!!errors.fullName} helperText={errors.fullName?.message} />
        <TextField fullWidth label="Email" margin="normal" {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
        <TextField fullWidth label="Mobile Number" margin="normal" {...register('mobile')} error={!!errors.mobile} helperText={errors.mobile?.message} />
        <TextField fullWidth label="Password" type="password" margin="normal" {...register('password')} error={!!errors.password} helperText={errors.password?.message} />
        <TextField fullWidth label="Confirm Password" type="password" margin="normal" {...register('confirmPassword')} error={!!errors.confirmPassword} helperText={errors.confirmPassword?.message} />
        <Button fullWidth type="submit" variant="contained" size="large" sx={{ mt: 2 }} disabled={isSubmitting}>
          {isSubmitting ? 'Registering...' : 'Register'}
        </Button>
      </form>

      <Box sx={{ mt: 2, textAlign: 'center' }}>
        <Link component={RouterLink} to="/login">Already registered? Sign in</Link>
      </Box>
    </AuthLayout>
  );
}
