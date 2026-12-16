import { useEffect, useState } from 'react';
import { saveAs } from 'file-saver';
import { useSnackbar } from 'notistack';
import { useParams } from 'react-router-dom';
import dayjs, { Dayjs } from 'dayjs';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import IconifyIcon from 'components/base/IconifyIcon';
import { useDeleteVlsAssessment, useVlsAssessments, useVlsAssessmentSummary } from 'hooks/useVlsAssessmentQuery';
import { useAuth } from 'redux/selectors/auth/authSelector';
import { exportVlsAssessments } from 'services/vlsAssessment.service';
import type { VlsAssessmentApplication, VlsAssessmentFilters } from 'types/vlsAssessment';
import { resolveClientModuleKey } from 'utils/clientModuleResolver';
import VlsAssessmentDeleteDialog from './VlsAssessmentDeleteDialog';
import VlsAssessmentDetailDrawer from './VlsAssessmentDetailDrawer';
import { CALL_TIME_LABELS, formatDateTime, STATUS_COLORS, STATUS_LABELS, VLS_ASSESSMENT_COLOR } from './vlsAssessmentUtils';

const SummaryCard = ({ label, value, icon, loading }: { label: string; value: string | number; icon: string; loading: boolean }) => (
  <Card variant="outlined" sx={{ minWidth: 0, minHeight: 92, borderRadius: 3 }}>
    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
        <Box minWidth={0} flex={1}>
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            {label}
          </Typography>
          {loading ? (
            <Skeleton variant="text" width="60%" height={32} />
          ) : (
            <Typography variant="h6" fontWeight={750}>
              {value}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            bgcolor: alpha(VLS_ASSESSMENT_COLOR, 0.1),
            color: VLS_ASSESSMENT_COLOR,
            flexShrink: 0,
          }}
        >
          <IconifyIcon icon={icon} width={20} />
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

const VlsAssessmentSection = ({ pageKey = 'decoding-of-practice', title = 'Decoding of Practice 2' }: { pageKey?: string; title?: string }) => {
  const { clientKey } = useParams<{ clientKey: string }>();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const isVlsModule = resolveClientModuleKey(clientKey) === 'vls_law';

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 450);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const filters: VlsAssessmentFilters = {
    page_key: pageKey,
    search: search || undefined,
    status: status || undefined,
    registered_start_date: startDate || undefined,
    registered_end_date: endDate || undefined,
  };
  const listQuery = useVlsAssessments(clientKey, { ...filters, page, limit }, isVlsModule);
  const summaryQuery = useVlsAssessmentSummary(clientKey, filters, isVlsModule);
  const rows = listQuery.data?.data ?? [];
  const summary = summaryQuery.data?.data;
  const deleteMutation = useDeleteVlsAssessment(clientKey);
  const [applicationToDelete, setApplicationToDelete] = useState<VlsAssessmentApplication | null>(null);

  const totalPages = listQuery.data?.pagination.totalPages ?? 0;
  useEffect(() => {
    // Deleting the only row on the last page moves back a page.
    if (totalPages > 0 && page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const handleDelete = () => {
    if (!applicationToDelete) return;
    deleteMutation.mutate(applicationToDelete.id, { onSuccess: () => setApplicationToDelete(null) });
  };

  const updateFilter = (setter: (value: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };
  const updateDate = (setter: (value: string) => void) => (value: Dayjs | null) =>
    updateFilter(setter, value?.isValid() ? value.format('YYYY-MM-DD') : '');

  const resetFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatus('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await exportVlsAssessments(filters, user?.role === 'super-admin' ? clientKey : undefined);
      saveAs(
        new Blob([response.data], { type: 'text/csv;charset=utf-8' }),
        `${pageKey === 'criminal-judge' ? 'criminal-judge' : 'decoding-of-practice-2'}-${dayjs().format('YYYY-MM-DD')}.csv`,
      );
    } catch {
      enqueueSnackbar('Unable to export applications.', { variant: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  if (!isVlsModule) {
    return <Alert severity="error">This page is available only for the VLS Law client module.</Alert>;
  }

  const text = (field: keyof VlsAssessmentApplication, headerName: string, minWidth: number, flex = 1): GridColDef<VlsAssessmentApplication> => ({
    field,
    headerName,
    minWidth,
    flex,
    sortable: false,
    valueFormatter: (value: string | null) => value || '-',
  });
  // Each applicant gets different questions, so every cell shows its question and answer.
  const answerColumns: GridColDef<VlsAssessmentApplication>[] = Array.from({ length: 9 }, (_, index) => {
    const slot = index + 1;
    const find = (row: VlsAssessmentApplication) => row.answers?.find((answer) => answer.question_slot === slot);
    return {
      field: `question_${slot}`,
      headerName: 'Question and Answer',
      width: 280,
      sortable: false,
      renderCell: ({ row }) => {
        const answer = find(row);
        if (!answer) return '-';
        return (
          <Box minWidth={0} title={`${answer.question_text}\nAnswer: ${answer.selected_answer || '-'}`}>
            <Typography variant="caption" color="text.secondary" display="block" noWrap>
              {answer.question_text}
            </Typography>
            <Typography variant="body2" fontWeight={650} noWrap>
              {answer.selected_answer || '-'}
            </Typography>
          </Box>
        );
      },
    };
  });
  const columns: GridColDef<VlsAssessmentApplication>[] = [
    text('full_name', 'Name', 170, 1.2),
    text('mobile', 'Mobile', 140, 0.8),
    text('email', 'Email', 200, 1.2),
    text('professional_status', 'Professional Status', 170),
    text('learning_objective', 'Learning Objective', 230, 1.2),
    text('joining_timeline', 'Joining Timeline', 170),
    { ...text('wants_advisor_call', 'Advisor Call', 120), valueFormatter: (value: boolean) => value ? 'Yes' : 'No' },
    { ...text('preferred_call_time', 'Preferred Call Time', 180), valueFormatter: (value: string | null) => value ? CALL_TIME_LABELS[value] ?? value : '-' },
    {
      field: 'assessment_status',
      headerName: 'Assessment',
      minWidth: 130,
      sortable: false,
      renderCell: ({ row }) => (
        <Chip
          size="small"
          variant="outlined"
          color={STATUS_COLORS[row.assessment_status]}
          label={STATUS_LABELS[row.assessment_status]}
        />
      ),
    },
    { ...text('createdAt', 'Registered At', 185), valueFormatter: (value: string | null) => formatDateTime(value) },
    { ...text('completed_at', 'Completed At', 185), valueFormatter: (value: string | null) => formatDateTime(value) },
    text('sheet_sync_status', 'Sheet Status', 120, 0.6),
    ...answerColumns,
    {
      field: 'actions',
      headerName: 'Actions',
      width: 170,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5}>
          <Button size="small" variant="contained" onClick={() => setSelectedId(row.id)} aria-label={`View ${row.full_name}`}>
            View
          </Button>
          <Button size="small" variant="contained" color="error" onClick={() => setApplicationToDelete(row)} aria-label={`Delete ${row.full_name}`}>
            Delete
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2.5, p: { xs: 2, md: 3 } }}>
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2.25, md: 3 },
          borderRadius: 3,
          bgcolor: alpha(VLS_ASSESSMENT_COLOR, 0.035),
          borderColor: alpha(VLS_ASSESSMENT_COLOR, 0.18),
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1.75} minWidth={0}>
            <Box sx={{ width: 46, height: 46, borderRadius: 2.5, display: 'grid', placeItems: 'center', color: 'common.white', bgcolor: VLS_ASSESSMENT_COLOR }}>
              <IconifyIcon icon="mingcute:bank-line" width={24} />
            </Box>
            <Box minWidth={0}>
              <Typography variant="h4" fontWeight={750} sx={{ fontSize: { xs: '1.55rem', md: '2rem' } }}>
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={0.35}>
                Review assessment registrations and answers
              </Typography>
            </Box>
          </Stack>
          <Button
            variant="outlined"
            onClick={handleExport}
            disabled={isExporting}
            startIcon={isExporting ? <CircularProgress size={16} color="inherit" /> : <IconifyIcon icon="mdi:download-outline" />}
            sx={{ borderColor: alpha(VLS_ASSESSMENT_COLOR, 0.28), color: VLS_ASSESSMENT_COLOR, flexShrink: 0 }}
          >
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>
        </Stack>
      </Paper>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' } }}>
        {(
          [
            ['Total Registrations', summary?.total_registrations, 'mingcute:group-line'],
            ["Today's Registrations", summary?.today_registrations, 'mingcute:calendar-2-line'],
            ['Completed Assessments', summary?.completed_assessments, 'mingcute:check-circle-line'],
            ['Not Yet Completed', summary?.pending_assessments, 'mdi:clock-outline'],
          ] as const
        ).map(([label, value, icon]) => (
          <SummaryCard key={label} label={label} value={value ?? '-'} icon={icon} loading={summaryQuery.isLoading} />
        ))}
      </Box>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
        <Box sx={{ display: 'grid', gap: 1.5, alignItems: 'center', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(6, minmax(0, 1fr))' } }}>
          <TextField
            fullWidth
            size="small"
            value={searchInput}
            onChange={(event) => updateFilter(setSearchInput, event.target.value)}
            placeholder="Search name, mobile or email"
            sx={{ gridColumn: { xs: '1 / -1', lg: 'span 2' } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconifyIcon icon="mdi:magnify" width={19} />
                </InputAdornment>
              ),
            }}
          />
          <TextField select fullWidth size="small" label="Assessment Status" value={status} onChange={(event) => updateFilter(setStatus, event.target.value)}>
            <MenuItem value="">All Statuses</MenuItem>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <DatePicker
            label="Registered From"
            value={startDate ? dayjs(startDate) : null}
            onChange={updateDate(setStartDate)}
            maxDate={endDate ? dayjs(endDate) : undefined}
            slotProps={{ textField: { size: 'small', fullWidth: true }, actionBar: { actions: ['clear'] } }}
          />
          <DatePicker
            label="Registered To"
            value={endDate ? dayjs(endDate) : null}
            onChange={updateDate(setEndDate)}
            minDate={startDate ? dayjs(startDate) : undefined}
            slotProps={{ textField: { size: 'small', fullWidth: true }, actionBar: { actions: ['clear'] } }}
          />
          <Button variant="text" color="inherit" onClick={resetFilters} startIcon={<IconifyIcon icon="mdi:filter-off-outline" />}>
            Clear Filters
          </Button>
        </Box>
      </Paper>

      {listQuery.isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => listQuery.refetch()}>
              Retry
            </Button>
          }
        >
          Unable to load {title} applications.
        </Alert>
      ) : (
        <Paper variant="outlined" sx={{ minWidth: 0, borderRadius: 3, overflow: 'hidden' }}>
          <DataGrid
            autoHeight
            rows={rows}
            columns={columns}
            loading={listQuery.isLoading || listQuery.isFetching}
            rowCount={listQuery.data?.pagination.total ?? 0}
            paginationMode="server"
            paginationModel={{ page: page - 1, pageSize: limit }}
            onPaginationModelChange={(model) => {
              setPage(model.pageSize === limit ? model.page + 1 : 1);
              setLimit(model.pageSize);
            }}
            pageSizeOptions={[10, 20, 50, 100]}
            disableColumnMenu
            disableRowSelectionOnClick
            rowHeight={62}
            localeText={{ noRowsLabel: 'No applications found' }}
            sx={{
              border: 0,
              minHeight: 360,
              '& .MuiDataGrid-columnHeaders': { bgcolor: 'action.hover' },
              '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 700 },
              '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' },
            }}
          />
        </Paper>
      )}

      <VlsAssessmentDetailDrawer clientKey={clientKey} applicationId={selectedId} onClose={() => setSelectedId(null)} />
      <VlsAssessmentDeleteDialog
        application={applicationToDelete}
        isLoading={deleteMutation.isLoading}
        onClose={() => setApplicationToDelete(null)}
        onConfirm={handleDelete}
      />
    </Box>
  );
};

export default VlsAssessmentSection;
