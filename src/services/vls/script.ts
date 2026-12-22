export interface VlsPropertyLaw {
    id: number;
    name: string;
    mobile: string;
    email: string;
    program_type: "Masterclass" | "Course";
    years_of_practice: string | null;
    professional_status: string | null;
    advisor_call_requested: 'Yes' | 'No' | null;
    preferred_call_time: string | null;
    programm_date: string | null;
    registered_date: string;
    assessment_answers: Array<{ question_id: string; question_text?: string; selected_option_id: string; selected_answer?: string }> | null;
    assessment_score: number | null;
    assessment_total: number | null;
    page_name: string | null;
    ip_address: string | null;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    utm_term: string | null;
    utm_content: string | null;
    created_at: string;
    updated_at: string;
}

export interface VlsFamilyLaw {
    id: number;
    name: string;
    mobile: string;
    email: string;
    years_of_practice: string | null;
    amount: string | null;
    programm_date: string | null;
    registered_date: string;
    razorpay_order_id: string | null;
    razorpay_payment_id: string | null;
    razorpay_signature: string | null;
    payment_status: 'paid' | 'attempted' | 'failed' | 'cancelled' | 'waitlist';
    page_name: string | null;
    ip_address: string | null;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    utm_term: string | null;
    utm_content: string | null;
    created_at: string;
    updated_at: string;
}

export interface VlsAibe {
    id: number;
    name: string;
    mobile: string;
    email: string;
    amount: string;
    registered_date: string;
    programm_start_date: string;
    programm_end_date: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    created_at: string;
    updated_at: string;
}

export interface VlsAiForAdvocates {
    id: number;
    name: string;
    mobile: string;
    email: string;
    years_of_practice: string | null;
    amount: string | null;
    programm_date: string | null;
    registered_date: string;
    razorpay_order_id: string | null;
    razorpay_payment_id: string | null;
    razorpay_signature: string | null;
    payment_status: 'paid' | 'attempted' | 'failed' | 'cancelled' | 'waitlist';
    captured?: string | null;
    page_name: string | null;
    ip_address: string | null;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    utm_term: string | null;
    utm_content: string | null;
    created_at: string;
    updated_at: string;
}

