import type { AxiosResponse } from 'axios';
import { _axios } from 'helper/axios';
import type {
  VlsAssessmentDetailResponse,
  VlsAssessmentFilters,
  VlsAssessmentListParams,
  VlsAssessmentListResponse,
  VlsAssessmentSummaryResponse,
} from 'types/vlsAssessment';

const BASE = '/vls-assessment/admin';

// Drops empty filters and adds the client a super-admin is viewing.
const query = (params: object, superAdminClientKey?: string) => {
  const cleaned = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  );
  return superAdminClientKey ? { ...cleaned, _client_key: superAdminClientKey } : cleaned;
};

const get = (path: string, params: object, superAdminClientKey?: string) =>
  _axios('get', `${BASE}${path}`, undefined, 'application/json', query(params, superAdminClientKey));

export const getVlsAssessments = async (params: VlsAssessmentListParams, superAdminClientKey?: string) =>
  (await get('', params, superAdminClientKey)) as VlsAssessmentListResponse;

export const getVlsAssessmentSummary = async (filters: VlsAssessmentFilters, superAdminClientKey?: string) =>
  (await get('/summary', filters, superAdminClientKey)) as VlsAssessmentSummaryResponse;

export const getVlsAssessmentById = async (id: number, superAdminClientKey?: string) =>
  (await get(`/${id}`, {}, superAdminClientKey)) as VlsAssessmentDetailResponse;

export const deleteVlsAssessment = async (id: number, superAdminClientKey?: string) =>
  (await _axios(
    'delete',
    `${BASE}/${id}`,
    undefined,
    'application/json',
    query({}, superAdminClientKey),
  )) as { success: boolean };

export const exportVlsAssessments =async (
  filters: VlsAssessmentFilters,
  superAdminClientKey?: string,
): Promise<AxiosResponse<Blob>> =>
  (await _axios(
    'get',
    `${BASE}/export`,
    undefined,
    'application/json',
    query(filters, superAdminClientKey),
    { responseType: 'blob', returnRawResponse: true },
  )) as AxiosResponse<Blob>;
