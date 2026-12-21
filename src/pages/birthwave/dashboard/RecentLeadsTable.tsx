import { Box, Chip, IconButton, Skeleton, Stack, Typography, Link as MuiLink } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { BirthwaveLead } from 'services/birthwave';
import { buildClientPortalPath } from 'routes/paths';
import { LEAD_SOURCE_LABELS, LEAD_STATUS_COLORS, LEAD_STATUS_LABELS, WEBSITE_SOURCE_LABELS } from '../constants';
import { cardSx, sectionTitleSx, GREEN, TEXT_DARK, TEXT_MUTED, CARD_BORDER } from './ui';

interface RecentLeadsTableProps {
  clientKey: string;
  leads: BirthwaveLead[];
  viewAllHref?: string;
  loading?: boolean;
}


// BW-UI-004: "Next Follow-up" is gone from this table. It rendered
// birthwave_leads.next_follow_up, a column only the manual Lead form ever writes
// — the task engine schedules a FOLLOW_UP task and never touches it — so the
// cell was empty on every recent lead. Live follow-ups are in the Follow-ups
// right-rail panel (task-sourced), on the Follow-ups page, and on Lead Detail.
const COLUMNS = ['Name', 'Service', 'Source', 'Status', 'Action'];

const RecentLeadsTable = ({ clientKey, leads, viewAllHref, loading }: RecentLeadsTableProps) => {
  const navigate = useNavigate();

  const hrefFor = (lead: BirthwaveLead) => {
    if (lead.kind === 'website' && lead.source_key) {
      return `${buildClientPortalPath(clientKey, 'leads')}?view=${encodeURIComponent(lead.source_key)}`;
    }
    const detailView = lead.source_provider === 'CLINIC_REGISTRATION'
      ? 'clinic_registration'
      : lead.source_provider?.startsWith('birthwave_') ? lead.source_provider : '';
    const suffix = detailView ? `?view=${encodeURIComponent(detailView)}` : '';
    return `${buildClientPortalPath(clientKey, `leads/${lead.id}`)}${suffix}`;
  };

  return (
  <Box sx={cardSx}>
    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
      <Typography sx={sectionTitleSx}>Recent Leads</Typography>
      <MuiLink
        component={Link}
        to={viewAllHref || buildClientPortalPath(clientKey, 'leads')}
        sx={{ fontSize: '0.78rem', fontWeight: 600, color: GREEN, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
      >
        View all
      </MuiLink>
    </Stack>

    {loading ? (
      <Stack direction="column" spacing={1}>
        {[1, 2, 3, 4].map((i) => (
          <Stack key={i} direction="row" alignItems="center" spacing={2} sx={{ height: 40 }}>
            <Skeleton width="27%" />
            <Skeleton width="24%" />
            <Skeleton width="13%" />
            <Skeleton variant="rounded" width="13%" height={20} />
            <Skeleton variant="circular" width={20} height={20} />
          </Stack>
        ))}
      </Stack>
    ) : leads.length === 0 ? (
      <Typography variant="body2" sx={{ color: TEXT_MUTED, py: 2 }}>
        No leads yet — use "Add Lead" to create the first one.
      </Typography>
    ) : (
      <Box sx={{ overflowX: 'auto' }}>
        <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', minWidth: 540 }}>
          <Box component="thead">
            <Box component="tr">
              {COLUMNS.map((col) => (
                <Box
                  component="th"
                  key={col}
                  sx={{
                    textAlign: 'left',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: TEXT_MUTED,
                    borderBottom: '1px solid',
                    borderColor: CARD_BORDER,
                    py: 1,
                    pr: 2,
                  }}
                >
                  {col}
                </Box>
              ))}
            </Box>
          </Box>
          <Box component="tbody">
            {leads.map((lead) => {
              const statusColor = LEAD_STATUS_COLORS[lead.status] || { bg: 'var(--bw-surface-2)', fg: TEXT_MUTED };
              return (
                <Box
                  component="tr"
                  key={`${lead.kind || 'crm'}-${lead.id}`}
                  onClick={() => navigate(hrefFor(lead))}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${lead.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(hrefFor(lead));
                    }
                  }}
                  sx={{ cursor: 'pointer', '&:hover td': { bgcolor: 'var(--bw-hover)' }, '&:focus-visible': { outline: '2px solid #29AF81', outlineOffset: -2 } }}
                >
                  <Box component="td" sx={{ py: 1.15, pr: 2, borderBottom: '1px solid', borderColor: CARD_BORDER, fontSize: '0.82rem', fontWeight: 600, color: TEXT_DARK, whiteSpace: 'nowrap' }}>
                    {lead.name}
                  </Box>
                  <Box component="td" sx={{ py: 1.15, pr: 2, borderBottom: '1px solid', borderColor: CARD_BORDER, fontSize: '0.8rem', color: TEXT_DARK, whiteSpace: 'nowrap' }}>
                    {lead.service || '—'}
                  </Box>
                  <Box component="td" sx={{ py: 1.15, pr: 2, borderBottom: '1px solid', borderColor: CARD_BORDER, fontSize: '0.8rem', color: TEXT_DARK, whiteSpace: 'nowrap' }}>
                    {(lead.source_key && WEBSITE_SOURCE_LABELS[lead.source_key]) || (lead.source_provider && WEBSITE_SOURCE_LABELS[lead.source_provider]) || (lead.source ? LEAD_SOURCE_LABELS[lead.source.toLowerCase()] || lead.source : '—')}
                  </Box>
                  <Box component="td" sx={{ py: 1.15, pr: 2, borderBottom: '1px solid', borderColor: CARD_BORDER }}>
                    <Chip
                      label={LEAD_STATUS_LABELS[lead.status] || lead.status}
                      size="small"
                      sx={{
                        bgcolor: statusColor.bg,
                        color: statusColor.fg,
                        fontWeight: 700,
                        fontSize: '0.68rem',
                        height: 22,
                      }}
                    />
                  </Box>
                  <Box component="td" sx={{ py: 1.15, borderBottom: '1px solid', borderColor: CARD_BORDER }}>
                    <IconButton
                      component={Link}
                      to={hrefFor(lead)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Open ${lead.name}`}
                      size="small"
                      sx={{ color: TEXT_MUTED, '&:hover': { color: GREEN } }}
                    >
                      <Icon icon="hugeicons:arrow-right-01" width={16} height={16} />
                    </IconButton>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>
    )}
  </Box>
  );
};

export default RecentLeadsTable;
