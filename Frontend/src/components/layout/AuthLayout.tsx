import { Box, Container, Typography, Paper, alpha } from '@mui/material';
import { ReactNode } from 'react';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import { PORTAL_NAME, PORTAL_TAGLINE } from '../../constants/branding';

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

/** Split-panel auth layout — branding left, form right (responsive). */
export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      {/* Branding panel */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flex: 1,
          background: 'linear-gradient(160deg, #0d47a1 0%, #1565c0 50%, #0288d1 100%)',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          p: 6,
          color: 'white',
        }}
      >
        <AccountBalanceIcon sx={{ fontSize: 72, mb: 3, opacity: 0.9 }} />
        <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom>
          {PORTAL_NAME}
        </Typography>
        <Typography variant="h6" textAlign="center" sx={{ opacity: 0.85, maxWidth: 420, fontWeight: 400 }}>
          {PORTAL_TAGLINE}
        </Typography>
        <Box sx={{ mt: 4, display: 'flex', gap: 3 }}>
          {['Submit Online', 'Track Status', 'Get Resolved'].map((item) => (
            <Box key={item} sx={{ textAlign: 'center', px: 2, py: 1, borderRadius: 2, bgcolor: alpha('#fff', 0.1) }}>
              <Typography variant="body2" fontWeight={500}>{item}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Form panel — no portal heading above the card */}
      <Box sx={{ flex: { xs: 1, md: 0.55 }, display: 'flex', alignItems: 'center', bgcolor: 'background.default', p: { xs: 2, sm: 4 } }}>
        <Container maxWidth="sm">
          <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3 }}>
            {title && (
              <Typography variant="h5" fontWeight={700} color="primary" gutterBottom>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {subtitle}
              </Typography>
            )}
            {children}
          </Paper>
        </Container>
      </Box>
    </Box>
  );
}
