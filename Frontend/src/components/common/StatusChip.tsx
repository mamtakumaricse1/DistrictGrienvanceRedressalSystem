import { Chip } from '@mui/material';

const statusColors: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  SUBMITTED: 'info',
  UNDER_REVIEW: 'info',
  ASSIGNED: 'primary',
  IN_PROGRESS: 'warning',
  INFO_REQUIRED: 'warning',
  ACTION_TAKEN: 'secondary',
  RESOLVED: 'success',
  REOPENED: 'error',
  CLOSED: 'default',
  ESCALATED: 'error',
};

export default function StatusChip({ status }: { status?: string }) {
  const code = status || 'SUBMITTED';
  return <Chip label={code.replace(/_/g, ' ')} color={statusColors[code] || 'default'} size="small" />;
}
