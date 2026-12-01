import dayjs from 'dayjs';
import type { VlsAssessmentStatus } from 'types/vlsAssessment';

export const VLS_ASSESSMENT_COLOR = '#1d4ed8';

export const STATUS_LABELS: Record<VlsAssessmentStatus, string> = {
  registered: 'Registered',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export const STATUS_COLORS: Record<VlsAssessmentStatus, 'default' | 'warning' | 'success'> = {
  registered: 'default',
  in_progress: 'warning',
  completed: 'success',
};

export const formatDateTime = (value: string | null) =>
  value ? dayjs(value).format('DD MMM YYYY, hh:mm A') : '-';
