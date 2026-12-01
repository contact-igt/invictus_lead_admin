import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useSnackbar } from 'notistack';
import { useAuth } from 'redux/selectors/auth/authSelector';
import {
  deleteVlsAssessment,
  getVlsAssessmentById,
  getVlsAssessments,
  getVlsAssessmentSummary,
} from 'services/vlsAssessment.service';
import type {
  VlsAssessmentDetailResponse,
  VlsAssessmentFilters,
  VlsAssessmentListParams,
  VlsAssessmentListResponse,
  VlsAssessmentSummaryResponse,
} from 'types/vlsAssessment';

const useSuperAdminClientKey = (clientKey?: string) => {
  const { user } = useAuth();
  return user?.role === 'super-admin' ? clientKey : undefined;
};

const options = { refetchOnWindowFocus: false, retry: 1 };

export const useVlsAssessments = (clientKey: string | undefined, params: VlsAssessmentListParams, enabled: boolean) => {
  const superAdminClientKey = useSuperAdminClientKey(clientKey);
  return useQuery<VlsAssessmentListResponse, unknown>(
    ['vls-assessment', 'list', clientKey, params],
    () => getVlsAssessments(params, superAdminClientKey),
    { ...options, enabled, keepPreviousData: true },
  );
};

export const useVlsAssessmentSummary = (clientKey: string | undefined, filters: VlsAssessmentFilters, enabled: boolean) => {
  const superAdminClientKey = useSuperAdminClientKey(clientKey);
  return useQuery<VlsAssessmentSummaryResponse, unknown>(
    ['vls-assessment', 'summary', clientKey, filters],
    () => getVlsAssessmentSummary(filters, superAdminClientKey),
    { ...options, enabled },
  );
};

export const useDeleteVlsAssessment = (clientKey: string | undefined) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const superAdminClientKey = useSuperAdminClientKey(clientKey);
  return useMutation<unknown, unknown, number>((id) => deleteVlsAssessment(id, superAdminClientKey), {
    onSuccess: () => {
      enqueueSnackbar('Application deleted successfully', { variant: 'success' });
      queryClient.invalidateQueries(['vls-assessment', 'list', clientKey]);
      queryClient.invalidateQueries(['vls-assessment', 'summary', clientKey]);
    },
    onError: () => {
      enqueueSnackbar('Unable to delete application.', { variant: 'error' });
    },
  });
};

export const useVlsAssessment = (clientKey: string | undefined, id: number | null) => {
  const superAdminClientKey = useSuperAdminClientKey(clientKey);
  return useQuery<VlsAssessmentDetailResponse, unknown>(
    ['vls-assessment', 'detail', clientKey, id],
    () => getVlsAssessmentById(id as number, superAdminClientKey),
    { ...options, enabled: id !== null },
  );
};
