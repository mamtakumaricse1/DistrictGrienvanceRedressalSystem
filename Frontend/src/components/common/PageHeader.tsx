import { Box, Typography, Breadcrumbs, Link } from '@mui/material';
import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}

/** Consistent page title block used across all authenticated pages. */
export default function PageHeader({ title, subtitle, action, breadcrumbs }: PageHeaderProps) {
  return (
    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3} flexWrap="wrap" gap={2}>
      <Box>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs sx={{ mb: 1 }}>
            {breadcrumbs.map((b, i) =>
              b.href ? (
                <Link key={i} underline="hover" color="inherit" href={b.href} sx={{ fontSize: '0.85rem' }}>
                  {b.label}
                </Link>
              ) : (
                <Typography key={i} color="text.secondary" sx={{ fontSize: '0.85rem' }}>{b.label}</Typography>
              )
            )}
          </Breadcrumbs>
        )}
        <Typography variant="h5" fontWeight={700} color="text.primary">{title}</Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}
