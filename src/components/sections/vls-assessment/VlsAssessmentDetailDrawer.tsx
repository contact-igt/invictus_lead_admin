import { Alert, Box, CircularProgress, Divider, Drawer, IconButton, Stack, Typography } from '@mui/material';
import IconifyIcon from 'components/base/IconifyIcon';
import { useVlsAssessment } from 'hooks/useVlsAssessmentQuery';
import { CALL_TIME_LABELS, formatDateTime, STATUS_LABELS } from './vlsAssessmentUtils';

interface Props {
  clientKey: string | undefined;
  applicationId: number | null;
  onClose: () => void;
}

const Field = ({ label, value }: { label: string; value: string }) => (
  <Box>
    <Typography variant="caption" color="text.secondary" fontWeight={700}>
      {label}
    </Typography>
    <Typography variant="body2" color="text.primary" sx={{ overflowWrap: 'anywhere' }}>
      {value || '-'}
    </Typography>
  </Box>
);

const VlsAssessmentDetailDrawer = ({ clientKey, applicationId, onClose }: Props) => {
  const { data, isLoading, isError } = useVlsAssessment(clientKey, applicationId);
  const application = data?.data.application;
  const answers = data?.data.answers ?? [];

  return (
    <Drawer
      anchor="right"
      open={applicationId !== null}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 520 } } }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" p={2.5}>
        <Typography variant="h6" fontWeight={750}>
          Applicant details
        </Typography>
        <IconButton onClick={onClose} aria-label="Close">
          <IconifyIcon icon="mdi:close" />
        </IconButton>
      </Stack>
      <Divider />
      {/* The theme makes Stack horizontal unless a direction is given. */}
      <Stack direction="column" spacing={2} p={2.5}>
        {isLoading && <CircularProgress sx={{ alignSelf: 'center' }} />}
        {isError && <Alert severity="error">Unable to load this application.</Alert>}
        {application && (
          <>
            <Field label="Name" value={application.full_name} />
            <Field label="Mobile" value={application.mobile} />
            <Field label="Email" value={application.email} />
            <Field label="Professional Status" value={application.professional_status} />
            <Field label="Learning Objective" value={application.learning_objective ?? ''} />
            <Field label="Joining Timeline" value={application.joining_timeline ?? ''} />
            <Field label="Advisor Call" value={application.wants_advisor_call ? 'Yes' : 'No'} />
            <Field label="Preferred Call Time" value={CALL_TIME_LABELS[application.preferred_call_time ?? ''] ?? application.preferred_call_time ?? ''} />
            <Field label="Marketing Consent" value={application.marketing_consent ? 'Yes' : 'No'} />
            <Field label="Assessment Status" value={STATUS_LABELS[application.assessment_status]} />
            <Field label="Registered At" value={formatDateTime(application.createdAt)} />
            <Field label="Completed At" value={formatDateTime(application.completed_at)} />
            <Field label="Request ID" value={application.request_id} />
            <Divider />
            <Typography variant="subtitle1" fontWeight={750}>
              Answers ({answers.length} of 9)
            </Typography>
            {answers.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No answers saved yet.
              </Typography>
            )}
            {answers.map((answer) => (
              <Box key={answer.question_slot}>
                <Typography variant="body2" fontWeight={650}>
                  {answer.question_text}
                </Typography>
                <Typography variant="body2" color="text.primary" mt={0.5}>
                  {answer.selected_answer || '-'}
                </Typography>
              </Box>
            ))}
          </>
        )}
      </Stack>
    </Drawer>
  );
};

export default VlsAssessmentDetailDrawer;
