export type VlsAssessmentStatus = 'registered' | 'in_progress' | 'completed';

export interface VlsAssessmentApplication {
  id: number;
  request_id: string;
  full_name: string;
  mobile: string;
  email: string;
  professional_status: string;
  learning_objective: string | null;
  joining_timeline: string | null;
  wants_advisor_call: boolean;
  preferred_call_time: string | null;
  contact_consent: boolean;
  marketing_consent: boolean;
  assessment_status: VlsAssessmentStatus;
  current_question: number;
  started_at: string | null;
  completed_at: string | null;
  sheet_sync_status: string;
  page_key: string;
  createdAt: string;
  /** Sent by the list only, and empty until the assessment is submitted. */
  answers?: VlsAssessmentAnswer[];
}

export interface VlsAssessmentAnswer {
  question_slot: number;
  question_text: string;
  selected_answer: string | null;
}

export interface VlsAssessmentFilters {
  page_key?: string;
  search?: string;
  status?: string;
  registered_start_date?: string;
  registered_end_date?: string;
}

export interface VlsAssessmentListParams extends VlsAssessmentFilters {
  page: number;
  limit: number;
}

export interface VlsAssessmentListResponse {
  success: boolean;
  data: VlsAssessmentApplication[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface VlsAssessmentSummaryResponse {
  success: boolean;
  data: {
    total_registrations: number;
    today_registrations: number;
    completed_assessments: number;
    pending_assessments: number;
  };
}

export interface VlsAssessmentDetailResponse {
  success: boolean;
  data: { application: VlsAssessmentApplication; answers: VlsAssessmentAnswer[] };
}
