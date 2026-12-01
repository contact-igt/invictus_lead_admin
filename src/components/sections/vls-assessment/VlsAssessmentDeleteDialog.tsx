import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import type { VlsAssessmentApplication } from 'types/vlsAssessment';

interface Props {
  application: VlsAssessmentApplication | null;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const VlsAssessmentDeleteDialog = ({ application, isLoading, onClose, onConfirm }: Props) => (
  <Dialog open={application !== null} onClose={isLoading ? undefined : onClose} maxWidth="xs" fullWidth>
    <DialogTitle fontWeight={750}>Delete application?</DialogTitle>
    <DialogContent>
      <DialogContentText>
        This will permanently delete the application and answers for &quot;{application?.full_name}&quot;. The row
        in the Google Sheet is not removed. This action cannot be undone.
      </DialogContentText>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2.5 }}>
      <Button color="inherit" variant="outlined" onClick={onClose} disabled={isLoading}>
        Cancel
      </Button>
      <Button color="error" variant="contained" onClick={onConfirm} disabled={isLoading}>
        {isLoading ? 'Deleting...' : 'Delete'}
      </Button>
    </DialogActions>
  </Dialog>
);

export default VlsAssessmentDeleteDialog;
