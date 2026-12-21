export const LEAD_STATUS_ORDER = ['new_lead', 'contacted', 'consultation_booked', 'visited', 'converted'] as const;

export const LEAD_STATUS_LABELS: Record<string, string> = {
  new_lead: 'New Lead',
  assigned: 'Assigned',
  contacted: 'Contacted',
  consultation_booked: 'Consultation Booked',
  visited: 'Visited',
  converted: 'Converted',
};

export const LEAD_STAGE_LABELS: Record<string, string> = {
  NEW: 'New',
  ASSIGNED: 'Assigned',
  CONTACTING: 'Contacting',
  CONTACTED: 'Contacted',
  QUALIFIED: 'Qualified',
  INTERESTED: 'Interested',
  APPOINTMENT_SCHEDULED: 'Appointment Scheduled',
  ATTENDED: 'Attended',
  CONVERTED: 'Converted',
  LOST: 'Lost',
  INVALID: 'Invalid',
};

export const LEAD_STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  new_lead: { bg: 'var(--bw-tint-blue)', fg: '#2563EB' },
  assigned: { bg: 'var(--bw-tint-green)', fg: '#15803D' },
  contacted: { bg: 'var(--bw-tint-amber)', fg: '#F59E0B' },
  consultation_booked: { bg: 'var(--bw-tint-green)', fg: '#16A34A' },
  visited: { bg: 'var(--bw-tint-violet)', fg: '#7C3AED' },
  converted: { bg: 'var(--bw-tint-green)', fg: '#29AF81' },
};

export const LEAD_SOURCE_LABELS: Record<string, string> = {
  google_ads: 'Google Ads',
  meta_ads: 'Meta Ads',
  instagram: 'Instagram',
  website: 'Website',
  whatsapp: 'WhatsApp',
  walk_in: 'Walk-in',
  clinic_registration: 'Clinic registrations',
  referral: 'Referral',
  other: 'Other',
};

export const formatBirthwaveUtmSourceLabel = (input: unknown) => {
  const value = typeof input === 'string' ? input.trim() : '';
  if (!value) return 'Unknown';
  const normalized = value.toLowerCase();
  if (normalized === 'ig' || normalized.includes('instagram') || normalized === 'instagr.am') return 'Instagram';
  if (['fb', 'fbook', 'meta', 'messenger', 'fb.com', 'fb.me'].includes(normalized) || normalized.includes('facebook')) return 'Facebook';
  if (normalized === 'yt' || normalized.includes('youtube') || normalized === 'youtu.be') return 'YouTube';
  if (normalized.includes('google')) return 'Google';
  if (normalized === 'tt' || normalized.includes('tiktok') || normalized.includes('tik-tok') || normalized.includes('bytedance')) return 'TikTok';
  if (normalized === 'snap' || normalized.includes('snapchat')) return 'Snapchat';
  if (['x', 'x.com', 't.co'].includes(normalized) || normalized.includes('twitter')) return 'X';
  if (normalized.includes('linkedin') || normalized === 'lnkd.in') return 'LinkedIn';
  if (normalized.includes('pinterest') || normalized === 'pin.it') return 'Pinterest';
  if (normalized.includes('reddit') || normalized === 'redd.it') return 'Reddit';
  if (normalized.includes('whatsapp') || normalized === 'wa.me') return 'WhatsApp';
  if (normalized.includes('bing') || normalized.includes('microsoft')) return 'Bing';
  if (normalized.includes('yandex')) return 'Yandex';
  if (normalized === 'direct' || normalized === '(direct)') return 'Direct';
  const cleaned = value.trim()
    .replace(/^https?:\/\//i, '')
    .split(/[/?#]/, 1)[0]
    .replace(/^www\./i, '');
  const withoutPublicSuffix = cleaned.replace(/\.(?:com\.au|co\.uk|org\.uk|com\.in|co\.in|co\.nz|com\.br|com\.sg|com|org|net|io|co|ai|in|app|dev|edu|gov|biz|info)$/i, '');
  const readable = (withoutPublicSuffix || cleaned).replace(/[._-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return readable.replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
};

export const getBirthwaveUtmSourceFilterValue = (input: unknown) => {
  const value = typeof input === 'string' ? input.trim() : '';
  if (!value) return '';
  const label = formatBirthwaveUtmSourceLabel(value);
  const canonicalValues: Record<string, string> = {
    Direct: 'direct', Facebook: 'facebook', Google: 'google', Instagram: 'instagram',
    YouTube: 'youtube', TikTok: 'tiktok', Snapchat: 'snapchat', X: 'x', LinkedIn: 'linkedin',
    Pinterest: 'pinterest', Reddit: 'reddit', WhatsApp: 'whatsapp', Bing: 'bing', Yandex: 'yandex',
  };
  return canonicalValues[label] || value;
};

export const WEBSITE_SOURCE_LABELS: Record<string, string> = {
  birthwave_website: 'Website Inquiries',
  birthwave_workshop: 'Childbirth Workshop',
  birthwave_normalbirth: 'Normal Birth',
  birthwave_naturalbirth: 'Natural Birth',
  birthwave_pregnancycare: 'Pregnancy Care',
  birthwave_vbac: 'VBAC',
  birthwave_vaginismus: 'Vaginismus',
  birthwave_prenatal_yoga: 'Prenatal Yoga',
};

export const WEBSITE_SOURCE_ORDER = [
  'birthwave_website',
  'birthwave_workshop',
  'birthwave_normalbirth',
  'birthwave_naturalbirth',
  'birthwave_pregnancycare',
  'birthwave_vbac',
  'birthwave_vaginismus',
  'birthwave_prenatal_yoga',
] as const;

export const WEBSITE_LEAD_STATUS_LABELS: Record<string, string> = {
  New: 'New',
  Contacted: 'Contacted',
  'In Progress': 'In Progress',
  Converted: 'Converted',
  Closed: 'Closed',
};

export const WEBSITE_LEAD_STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  New: { bg: 'var(--bw-tint-blue)', fg: '#2563EB' },
  Contacted: { bg: 'var(--bw-tint-amber)', fg: '#F59E0B' },
  'In Progress': { bg: 'var(--bw-tint-violet)', fg: '#7C3AED' },
  Converted: { bg: 'var(--bw-tint-green)', fg: '#29AF81' },
  Closed: { bg: 'var(--bw-surface-2)', fg: 'var(--bw-text-muted)' },
};

export const APPOINTMENT_STATUS_LABELS: Record<string, string> = {
  scheduled: 'Scheduled',
  confirmed: 'Confirmed',
  completed: 'Completed',
  no_show: 'No-show',
  cancelled: 'Cancelled',
};

export const APPOINTMENT_STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  scheduled: { bg: 'var(--bw-tint-blue)', fg: '#2563EB' },
  confirmed: { bg: 'var(--bw-tint-green)', fg: '#16A34A' },
  completed: { bg: 'var(--bw-tint-green)', fg: '#29AF81' },
  no_show: { bg: 'var(--bw-tint-red)', fg: '#EF4444' },
  cancelled: { bg: 'var(--bw-surface-2)', fg: 'var(--bw-text-muted)' },
};

// Clinic check-in registrations arrive as CRM leads (source "clinic_registration",
// source_provider "CLINIC_REGISTRATION"); the Leads list shows them as a view.
export const CLINIC_VIEW_KEY = 'clinic_registration';
export const CLINIC_PROVIDER = 'CLINIC_REGISTRATION';

export const CLINIC_CONCERN_LABELS: Record<string, string> = {
  pregnancy: 'Pregnancy',
  fertility: 'Fertility',
  gynaecology: 'Gynaecology',
  paediatrics: 'Paediatrics',
  vbac: 'VBAC',
  vaginismus: 'Vaginismus',
  not_sure: 'Not sure yet',
};

export const CLINIC_HEARD_FROM_LABELS: Record<string, string> = {
  doctor: 'Doctor',
  google_maps: 'Google Maps',
  google_search: 'Google Search',
  friends_family: 'Friends / Family',
  chatgpt: 'ChatGPT',
  instagram: 'Instagram',
  facebook: 'Facebook',
  youtube: 'YouTube',
  other: 'Other',
};
