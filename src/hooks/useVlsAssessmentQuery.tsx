import { useQuery } from 'react-query';
import { useAuth } from 'redux/selectors/auth/authSelector';
import {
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

export const useVlsAssessment = (clientKey: string | undefined, id: number | null) => {
  const superAdminClientKey = useSuperAdminClientKey(clientKey);
  return useQuery<VlsAssessmentDetailResponse, unknown>(
    ['vls-assessment', 'detail', clientKey, id],
    () => getVlsAssessmentById(id as number, superAdminClientKey),
    { ...options, enabled: id !== null },
  );
};
