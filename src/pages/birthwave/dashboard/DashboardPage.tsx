import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Button, MenuItem, Select, Skeleton, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { useBirthwaveScope } from '../useBirthwaveScope';
import { useBirthwaveDashboardQuery, useBirthwaveDoctorsQuery } from 'components/hooks/useBirthwaveQuery';
import { formatBirthwaveUtmSourceLabel, LEAD_SOURCE_LABELS, WEBSITE_SOURCE_LABELS } from '../constants';
import { cardSx, GREEN, TEXT_DARK, TEXT_MUTED } from './ui';
import { buildClientPortalPath } from 'routes/paths';
import {
  DateRangePreset,
  resolvePresetRange,
} from '../dateRangePresets';
import DateRangeControl from '../DateRangeControl';
import LeadsOverTimeChart from './LeadsOverTimeChart';
import LeadSourcesDonut from './LeadSourcesDonut';
import DoctorAppointments from './DoctorAppointments';
import LeadPipeline from './LeadPipeline';
import RecentLeadsTable from './RecentLeadsTable';
import RightRailPanels from './RightRailPanels';
import LeadFormDrawer from '../LeadFormDrawer';

interface KpiConfig {
  id: string;
  label: string;
  value: string | number;
  icon: string;
  color: string;
  trend: number | null;
  onClick?: () => void;
}

const kpiCardSx = { ...cardSx, flex: '1 1 150px', minWidth: 150 };
const DASHBOARD_SOURCE_LABELS: Record<string, string> = { ...LEAD_SOURCE_LABELS, meta_ads: 'Facebook / Meta Ads' };
const PLATFORM_SOURCE_LABELS: Record<string, string> = {
  instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', google: 'Google', tiktok: 'TikTok',
  snapchat: 'Snapchat', x: 'X', linkedin: 'LinkedIn', pinterest: 'Pinterest', reddit: 'Reddit',
  whatsapp: 'WhatsApp', bing: 'Bing', yandex: 'Yandex', direct: 'Direct',
};
const dashboardSourceLabel = (value: string) => value.startsWith('platform:')
  ? PLATFORM_SOURCE_LABELS[value.slice('platform:'.length)] || value.slice('platform:'.length)
  : value.startsWith('landing:')
    ? WEBSITE_SOURCE_LABELS[value.slice('landing:'.length)] || value.slice('landing:'.length)
    : value.startsWith('source:')
      ? DASHBOARD_SOURCE_LABELS[value.slice('source:'.length)] || value.slice('source:'.length)
    : value.startsWith('utm:')
      ? formatBirthwaveUtmSourceLabel(value.slice(4))
      : DASHBOARD_SOURCE_LABELS[value] || value;
const sourceFilterParams = (value: string): Record<string, string> => {
  if (value.startsWith('platform:')) return { utm_source_group: value.slice('platform:'.length) };
  if (value.startsWith('landing:')) return { source_provider: value.slice('landing:'.length) };
  if (value.startsWith('utm:')) return { utm_source: value.slice('utm:'.length) };
  if (value === 'website') return { source_kind: 'website' };
  if (value === 'source:website') return { source_kind: 'website' };
  if (value.startsWith('source:')) return { source: value.slice('source:'.length) };
  return value ? { source: value } : {};
};
const sourceOptionLabel = (option: { value: string; label: string }) => {
  if (option.value.startsWith('landing:')) {
    const key = option.value.slice('landing:'.length);
    return WEBSITE_SOURCE_LABELS[key] || option.label;
  }
  if (option.value.startsWith('platform:')) return dashboardSourceLabel(option.value);
  if (option.value.startsWith('source:')) return DASHBOARD_SOURCE_LABELS[option.value.slice('source:'.length)] || option.label;
  return dashboardSourceLabel(option.value);
};

const KpiSkeleton = () => (
  <Box sx={kpiCardSx}>
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <Skeleton variant="rounded" width={38} height={38} sx={{ borderRadius: '10px', flexShrink: 0 }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Skeleton width={32} height={22} />
        <Skeleton width="80%" height={16} />
      </Box>
    </Stack>
  </Box>
);

const SummarySkeleton = ({ rows }: { rows: number }) => (
  <Box sx={{ ...cardSx, p: 2.25 }}>
    <Skeleton width={128} height={24} sx={{ mb: 1.5 }} />
    {Array.from({ length: rows }, (_, index) => (
      <Stack key={index} direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 0.55 }}>
        <Skeleton width={index % 2 ? '42%' : '62%'} height={20} />
        <Skeleton width={24} height={20} />
      </Stack>
    ))}
  </Box>
);

const KpiCard = ({ label, value, icon, color, trend, onClick }: KpiConfig) => (
  <Box
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onClick={onClick}
    onKeyDown={(e) => {
      if (onClick && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onClick();
      }
    }}
    sx={{
      ...kpiCardSx,
      cursor: onClick ? 'pointer' : 'default',
      transition: 'box-shadow 120ms ease, border-color 120ms ease',
      '&:hover': onClick ? { borderColor: GREEN, boxShadow: '0 2px 10px rgba(41,175,129,0.12)' } : undefined,
      '&:focus-visible': onClick ? { outline: `2px solid ${GREEN}`, outlineOffset: 2 } : undefined,
    }}
  >
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <Box
        sx={{
          width: 38,
          height: 38,
          borderRadius: '10px',
          bgcolor: `${color}1A`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon icon={icon} width={19} height={19} color={color} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Stack direction="row" alignItems="baseline" spacing={0.75}>
          <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: TEXT_DARK, lineHeight: 1.2 }}>
            {value}
          </Typography>
          {trend !== null && (
            <Typography
              sx={{ fontSize: '0.68rem', fontWeight: 700, color: trend >= 0 ? '#16A34A' : '#EF4444' }}
            >
              {trend >= 0 ? '+' : ''}{trend}%
            </Typography>
          )}
        </Stack>
        <Typography noWrap sx={{ fontSize: '0.72rem', color: TEXT_MUTED, fontWeight: 600 }}>
          {label}
        </Typography>
      </Box>
    </Stack>
  </Box>
);

const DashboardPage = () => {
  const { activeClientKey, hasScope, scopedClientKey } = useBirthwaveScope();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const [source, setSource] = useState('');

  const preset = (searchParams.get('range') as DateRangePreset) || 'all';
  const customFrom = searchParams.get('from') || '';
  const customTo = searchParams.get('to') || '';

  const setPreset = (next: DateRangePreset) => {
    const params = new URLSearchParams(searchParams);
    params.set('range', next);
    if (next !== 'custom') {
      params.delete('from');
      params.delete('to');
    }
    setSearchParams(params, { replace: true });
  };

  const setCustomFrom = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('range', 'custom');
    params.set('from', value);
    setSearchParams(params, { replace: true });
  };

  const setCustomTo = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('range', 'custom');
    params.set('to', value);
    setSearchParams(params, { replace: true });
  };

  const resolvedRange = useMemo(() => {
    if (preset === 'custom') {
      return customFrom && customTo ? { startDate: customFrom, endDate: customTo } : null;
    }
    return resolvePresetRange(preset);
  }, [preset, customFrom, customTo]);

  const dashboardParams = useMemo(
    () => ({
      range: preset,
      ...(resolvedRange ? { start_date: resolvedRange.startDate, end_date: resolvedRange.endDate } : {}),
      ...sourceFilterParams(source),
    }),
    [preset, resolvedRange, source],
  );

  const { data: dashboard, isLoading } = useBirthwaveDashboardQuery(scopedClientKey, dashboardParams, {
    enabled: hasScope,
  });
  const { data: doctors = [] } = useBirthwaveDoctorsQuery(scopedClientKey, { active: true }, { enabled: hasScope });

  if (!hasScope) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography color="text.secondary">Please select a client.</Typography>
      </Box>
    );
  }

  const leadListParams = (extra: Record<string, string> = {}) => {
    const params = new URLSearchParams();
    if (resolvedRange) {
      params.set('range', 'custom');
      params.set('from', resolvedRange.startDate);
      params.set('to', resolvedRange.endDate);
    } else if (preset === 'all') {
      params.set('range', 'all');
    }
    Object.entries(sourceFilterParams(source)).forEach(([key, value]) => params.set(key, value));
    Object.entries(extra).forEach(([key, value]) => params.set(key, value));
    return params;
  };

  const goToLeads = (extra: Record<string, string> = {}) => {
    navigate(`${buildClientPortalPath(activeClientKey, 'leads')}?${leadListParams(extra).toString()}`);
  };

  const goToAppointments = (extra: Record<string, string> = {}) => {
    const params = new URLSearchParams({ ...(resolvedRange ? { from: resolvedRange.startDate, to: resolvedRange.endDate } : {}), ...extra });
    navigate(`${buildClientPortalPath(activeClientKey, 'appointments')}?${params.toString()}`);
  };

  const kpis = dashboard?.kpis;
  const operational = dashboard?.operational;
  const op = operational?.kpis || {};
  const dashboardUtmSources = (operational?.utm_sources || [])
    .filter((row) => row.source !== 'clinic_registration' && !row.source.startsWith('clinic:'));
  const donutSourceTotal = dashboardUtmSources.reduce((total, row) => total + row.count, 0);
  const dashboardOriginSources = (operational?.origin_sources || []).filter((row) => row.source !== 'clinic_registration' && !row.source.startsWith('clinic:'));
  const utmSourceDonutData = dashboardUtmSources.map((row) => ({
    ...row,
    percentage: donutSourceTotal ? Math.round((row.count / donutSourceTotal) * 1000) / 10 : 0,
  }));
  const kpiCards: KpiConfig[] = [
    ['new_leads', 'New Leads', 'solar:user-plus-rounded-linear', '#2563EB'], ['assigned_leads', 'Assigned Leads', 'hugeicons:user-check-02', GREEN], ['unassigned_leads', 'Unassigned Leads', 'hugeicons:user-question-02', '#EF4444'], ['tasks_due_today', 'Tasks Due Today', 'hugeicons:task-02', '#F59E0B'], ['tasks_completed_today', 'Tasks Completed Today', 'solar:check-circle-linear', '#16A34A'], ['overdue_tasks', 'Overdue Tasks', 'solar:alarm-linear', '#EF4444'], ['follow_ups_due', 'Follow-ups Due', 'solar:clock-circle-linear', '#7C3AED'], ['appointments_today', 'Appointments Today', 'solar:calendar-mark-linear', '#0EA5E9'], ['appointments_completed_attended', 'Completed / Attended', 'solar:check-circle-linear', '#16A34A'], ['no_shows', 'No Shows', 'solar:close-circle-linear', '#EF4444'], ['open_attention', 'Open Needs Attention', 'hugeicons:alert-02', '#DC2626'], ['lost_leads', 'Lost Leads', 'solar:archive-down-minimalistic-linear', '#64748B'], ['invalid_leads', 'Invalid Leads', 'solar:danger-triangle-linear', '#64748B'],
  ].map(([id, label, icon, color]) => ({ id, label, value: op[id] ?? 0, icon, color, trend: null }));
  // Leads created within the selected date range — distinct from "New Leads"
  // below, which only counts leads still in `new_lead` status within that
  // range. This is the headline number the date-range picker should move.
  const totalLeadsCard: KpiConfig = {
    id: 'total_leads',
    label: 'Total Leads',
    value: kpis?.total_leads ?? 0,
    icon: 'solar:users-group-rounded-linear',
    color: '#0F766E',
    trend: null,
    onClick: () => goToLeads(),
  };
  kpiCards.unshift(totalLeadsCard);

  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      {/* Header */}
      <Stack direction={{ xs: 'column', lg: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', lg: 'center' }} spacing={2} mb={3}>
        <Box>
          <Typography sx={{ fontSize: { xs: '1.35rem', sm: '1.6rem' }, fontWeight: 800, color: TEXT_DARK, letterSpacing: '-0.01em' }}>
            IGT Lead Panel
          </Typography>
          <Typography sx={{ fontSize: '0.85rem', color: TEXT_MUTED, mt: 0.5 }}>
            Lead, appointment and follow-up overview
          </Typography>
        </Box>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ minWidth: 0, width: { xs: '100%', lg: 'auto' } }}>
          <DateRangeControl
            preset={preset}
            onPresetChange={setPreset}
            showAllOption
            customFrom={customFrom}
            customTo={customTo}
            onCustomFromChange={setCustomFrom}
            onCustomToChange={setCustomTo}
          />

          <Select
            size="small"
            displayEmpty
            value={source}
            onChange={(e) => setSource(e.target.value)}
            sx={{ height: 38, fontSize: '0.8rem', minWidth: 0, width: { xs: '100%', sm: 150 } }}
            MenuProps={{ PaperProps: { sx: { maxHeight: 480 } } }}
            inputProps={{ 'aria-label': 'Filter by source' }}
          >
            <MenuItem value="">All Sources</MenuItem>
            {(dashboard?.source_filter_options ?? [])
              .filter((option) => option.group === 'utm_source')
              .map((option) => (
                <MenuItem key={option.value} value={option.value} title={option.value.startsWith('utm:') ? `UTM source: ${option.value.slice(4)}` : undefined}>
                  {sourceOptionLabel(option)} ({option.count})
                </MenuItem>
              ))}
          </Select>

          <Button
            variant="contained"
            startIcon={<Icon icon="mdi:plus" width={18} height={18} />}
            onClick={() => setAddLeadOpen(true)}
            sx={{
              height: 38,
              px: 2.25,
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: '10px',
              bgcolor: GREEN,
              boxShadow: 'none',
              flexShrink: 0,
              '&:hover': { bgcolor: '#218D68', boxShadow: 'none' },
            }}
          >
            Add Lead
          </Button>
        </Stack>
      </Stack>

      {isLoading && (
        <Box role="status" sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}>
          Loading dashboard
        </Box>
      )}
      <Box aria-busy={isLoading}>
      {/* KPI row */}
      <Stack direction="row" flexWrap="wrap" gap={2} mb={2.5}>
        {kpiCards.map((kpi) => (
          isLoading ? <KpiSkeleton key={kpi.id} /> : <KpiCard key={kpi.id} {...kpi} />
        ))}
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr 1fr' }, gap: 2.5, mb: 2.5 }}>
        {isLoading ? (
          <>
            <SummarySkeleton rows={3} />
            <SummarySkeleton rows={8} />
            <SummarySkeleton rows={5} />
          </>
        ) : (
          <>
        <Box sx={{ ...cardSx, p: 2.25 }}>
          <Typography sx={{ fontWeight: 800, color: TEXT_DARK, mb: 1.5 }}>Website &amp; Landing Pages</Typography>
          {dashboardOriginSources.slice(0, 8).map((row) => (
            <Stack key={row.source} direction="row" justifyContent="space-between" sx={{ py: 0.55 }}>
              <Typography variant="body2" color="text.secondary">{dashboardSourceLabel(row.source)}</Typography>
              <Typography variant="body2" fontWeight={800}>{row.count}</Typography>
            </Stack>
          ))}
          {!dashboardOriginSources.length && <Typography variant="body2" color="text.secondary">No website or landing-page leads in this range.</Typography>}
        </Box>
        <Box sx={{ ...cardSx, p: 2.25 }}><Typography sx={{ fontWeight: 800, color: TEXT_DARK, mb: 1.5 }}>Services</Typography>{(operational?.service_breakdown || []).slice(0, 8).map((row) => <Stack key={row.service} direction="row" justifyContent="space-between" sx={{ py: 0.55 }}><Typography variant="body2" color="text.secondary">{row.service}</Typography><Typography variant="body2" fontWeight={800}>{row.count}</Typography></Stack>)}{!operational?.service_breakdown?.length && <Typography variant="body2" color="text.secondary">No services in this range.</Typography>}</Box>
        <Box sx={{ ...cardSx, p: 2.25 }}><Typography sx={{ fontWeight: 800, color: TEXT_DARK, mb: 1.5 }}>Appointments Today</Typography>{Object.entries(operational?.appointment_summary || {}).map(([key, value]) => <Stack key={key} direction="row" justifyContent="space-between" sx={{ py: 0.55 }}><Typography variant="body2" color="text.secondary">{key.replace(/_/g, ' ')}</Typography><Typography variant="body2" fontWeight={800}>{value}</Typography></Stack>)}</Box>
          </>
        )}
      </Box>

      {/* Analytics row */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '5fr 3fr 4fr' },
          gap: 2.5,
          mb: 2.5,
          '& > *': { minWidth: 0 },
        }}
      >
        <LeadsOverTimeChart points={dashboard?.leads_over_time ?? []} loading={isLoading} />
        <LeadSourcesDonut
          sources={utmSourceDonutData}
          totalLeads={donutSourceTotal}
          loading={isLoading}
          onSourceClick={(src) => goToLeads(sourceFilterParams(src))}
          sourceLabel={dashboardSourceLabel}
        />
        <DoctorAppointments
          clientKey={activeClientKey}
          doctors={dashboard?.doctor_wise_appointments ?? []}
          loading={isLoading}
          onDoctorClick={(doctorId) => goToAppointments({ doctor_id: String(doctorId) })}
        />
      </Box>

      {/* Pipeline */}
      <Box mb={2.5}>
        <LeadPipeline
          pipeline={dashboard?.pipeline ?? []}
          loading={isLoading}
          onStageClick={(status) => goToLeads({ status })}
        />
      </Box>

      {/* Bottom row */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '8fr 4fr' },
          gap: 2.5,
          '& > *': { minWidth: 0 },
        }}
      >
        <RecentLeadsTable
          clientKey={activeClientKey}
          leads={dashboard?.recent_leads ?? []}
          viewAllHref={`${buildClientPortalPath(activeClientKey, 'leads')}?${leadListParams().toString()}`}
          loading={isLoading}
        />
        <RightRailPanels
          clientKey={activeClientKey}
          followUps={dashboard?.follow_up_reminders ?? []}
          schedule={dashboard?.today_schedule ?? []}
          loading={isLoading}
        />
      </Box>
      </Box>

      <LeadFormDrawer
        clientKey={scopedClientKey}
        open={addLeadOpen}
        onClose={() => setAddLeadOpen(false)}
        doctors={doctors}
      />
    </Box>
  );
};

export default DashboardPage;
