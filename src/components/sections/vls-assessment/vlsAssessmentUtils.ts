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

export const CALL_TIME_LABELS: Record<string, string> = { '10-11': '10:00 AM - 11:00 AM', '11-12': '11:00 AM - 12:00 PM', '12-1': '12:00 PM - 1:00 PM', '1-2': '1:00 PM - 2:00 PM', '2-3': '2:00 PM - 3:00 PM', '3-4': '3:00 PM - 4:00 PM', '4-5': '4:00 PM - 5:00 PM', '5-6': '5:00 PM - 6:00 PM', '6-7': '6:00 PM - 7:00 PM' };

