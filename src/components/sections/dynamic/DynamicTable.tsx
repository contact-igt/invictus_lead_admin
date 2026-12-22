import { useState, useMemo, useEffect } from 'react';
import { DataGrid, GridColDef, useGridApiRef, GridApi } from '@mui/x-data-grid';
import { Chip, Box, Typography, Menu, MenuItem, Tooltip, Button } from '@mui/material';
import TextField from '@mui/material/TextField';
import DataGridFooter from 'components/common/DataGridFooter';
import ActionMenu from 'components/sections/ActionMenu';
import dayjs from 'dayjs';
import { TableConfig, ColumnConfig } from 'config/clients';
import { getDayDropdownStatuses, isStatusTerminalForDays } from 'components/sections/pixel-eye/pixelEyeStatuses';
import { formatVlsDateTime } from 'utils/vlsDateTime';
import { parseAssessmentAnswers } from 'utils/assessmentAnswers';

interface DynamicTableProps {
  config: TableConfig;
  data: any[];
  searchText: string;
  isLoading: boolean;
  onInlineUpdate: (id: number | string, field: string, value: string) => void;
  onEdit: (id: number | string) => void;
  onView: (id: number | string) => void;
  onDelete: (id: number | string) => void;
  onFollowUpHistoryClick?: (row: any) => void;
}

const InlineEnumCell = ({
  value,
  rowId,
  field,
  header,
  options,
  onUpdate,
  disabled,
}: {
  value: string | null | undefined;
  rowId: number | string;
  field: string;
  header: string;
  options: string[];
  onUpdate: (id: number | string, field: string, value: string) => void;
  disabled?: boolean;
}) => {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const isBlockedEmpty = disabled && !value;
  const label = isBlockedEmpty ? '-' : value || `Set ${header}`;

  const getChipColor = () => {
    if (disabled) return 'default';
    if (field === 'payment_status' && value) {
      if (value === 'paid') return 'success';
      if (value === 'attempted') return 'warning';
      if (value === 'waitlist') return 'info';
      if (value === 'failed' || value === 'cancelled') return 'error';
    }
    return value ? 'primary' : 'default';
  };

  const chip = (
    <Chip
      label={label}
      size="small"
      color={getChipColor()}
      variant={isBlockedEmpty ? 'filled' : value ? 'filled' : 'outlined'}
      onClick={(e) => {
        e.stopPropagation();
        if (disabled) return;
        setAnchor(e.currentTarget);
      }}
      sx={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontWeight: 600,
        fontSize: isBlockedEmpty ? '0.8rem' : '0.72rem',
        maxWidth: 220,
        opacity: disabled ? 0.65 : 1,
        ...(isBlockedEmpty && { minWidth: 28, px: 0 }),
      }}
    />
  );

  return (
    <>
      {isBlockedEmpty ? (
        <Tooltip title="No next follow-up needed" arrow>
          {chip}
        </Tooltip>
      ) : (
        chip
      )}
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{
          paper: {
            sx: {
              maxHeight: 320,
              width: 240,
            },
          },
        }}
      >
        {options.map((option) => (
          <MenuItem
            key={option}
            selected={option === value}
            onClick={() => {
              onUpdate(rowId, field, option);
              setAnchor(null);
            }}
            sx={{ fontSize: '0.85rem' }}
          >
            {option}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

const normalizeInlineDate = (value: unknown) => {
  if (!value) return '';
  const text = String(value).trim();
  const lowered = text.toLowerCase();

  if (['---', '-', 'na', 'n/a', 'null', 'undefined'].includes(lowered)) {
    return '';
  }

  const short = text.length >= 10 ? text.slice(0, 10) : text;
  if (/^\d{4}-\d{2}-\d{2}$/.test(short)) {
    return short;
  }

  const parsed = dayjs(text);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : '';
};

const DAY_FIELDS = ['day_1', 'day_2', 'day_3', 'day_4', 'day_5'];

const getDayIndex = (field: string) => DAY_FIELDS.indexOf(field);

const isDayFieldLocked = (row: Record<string, any>, field: string) => {
  const dayIndex = getDayIndex(field);
  if (dayIndex < 0) return false;

  if (isStatusTerminalForDays(row.status)) {
    return true;
  }

  for (let i = 0; i < dayIndex; i++) {
    if (isStatusTerminalForDays(row[DAY_FIELDS[i]])) {
      return true;
    }
  }

  return false;
};

const InlineDateCell = ({
  value,
  rowId,
  field,
  header,
  onUpdate,
}: {
  value: string | null | undefined;
  rowId: number | string;
  field: string;
  header: string;
  onUpdate: (id: number | string, field: string, value: string) => void;
}) => {
  const [editing, setEditing] = useState(false);
  const normalized = normalizeInlineDate(value);

  if (editing) {
    return (
      <TextField
        type="date"
        value={normalized}
        size="small"
        autoFocus
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const newValue = e.target.value;
          if (newValue !== normalized) {
            onUpdate(rowId, field, newValue);
          }
          setEditing(false);
        }}
        onBlur={() => setEditing(false)}
      />
    );
  }

  return (
    <Chip
      label={normalized ? dayjs(normalized).format('DD MMM YYYY') : `Set ${header}`}
      size="small"
      color={normalized ? 'primary' : 'default'}
      variant={normalized ? 'filled' : 'outlined'}
      onClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      sx={{
        cursor: 'pointer',
        fontWeight: 600,
        fontSize: '0.72rem',
        maxWidth: 170,
      }}
    />
  );
};

const DynamicTable = ({
  config,
  data,
  searchText,
  isLoading,
  onInlineUpdate,
  onEdit,
  onView,
  onDelete,
  onFollowUpHistoryClick,
}: DynamicTableProps) => {
  const apiRef = useGridApiRef<GridApi>();
  const isPixelEyeLeads = config.endpoint === '/pixeleye' && config.id === 'leads';

  useEffect(() => {
    if (apiRef.current?.setQuickFilterValues) {
      apiRef.current.setQuickFilterValues(searchText.split(/\b\W+\b/).filter(Boolean));
    }
  }, [apiRef, searchText]);

  const columns: GridColDef[] = useMemo(() => {
    const cols = config.columns.map((col: ColumnConfig) => {
      const baseCol: GridColDef = {
        field: col.field,
        headerName: col.header,
        flex: col.flex || 1,
        minWidth: col.minWidth || 150,
        align: 'center',
        headerAlign: 'center',
      };

      // Handle custom renderers based on field type
      if ((col.type === 'status_chip' || col.type === 'select') && col.options?.length && col.inlineEditable !== false) {
        baseCol.renderCell = (params) => {
          let options = col.options || [];
          const isDayField = /^day_[1-5]$/.test(col.field);
          if (isDayField) {
            const dayNumber = parseInt(col.field.replace('day_', ''), 10);
            options = getDayDropdownStatuses(dayNumber);
          }
          const disabled = isDayFieldLocked(params.row, col.field);

          return (
            <InlineEnumCell
              value={params.value}
              rowId={params.row.id}
              field={col.field}
              header={col.header}
              options={options}
              onUpdate={onInlineUpdate}
              disabled={disabled}
            />
          );
        };
      } else if ((col.type === 'status_chip' || col.type === 'select') && col.options?.length) {
        baseCol.renderCell = (params) => (
          <Typography
            variant="body2"
            title={params.value ? String(params.value) : undefined}
            sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}
          >
            {params.value ? String(params.value) : '---'}
          </Typography>
        );
      } else if (col.type === 'date') {
        if (col.field === 'follow_up_date') {
          baseCol.renderCell = (params) => (
            <InlineDateCell
              value={params.value}
              rowId={params.row.id}
              field={col.field}
              header={col.header}
              onUpdate={onInlineUpdate}
            />
          );
        } else {
          baseCol.renderCell = (params) => (
            formatVlsDateTime(params.value)
          );
        }
      } else if (col.type === 'time') {
        baseCol.renderCell = (params) => (
          <Typography variant="body2">{params.value ? String(params.value).slice(0, 5) : '---'}</Typography>
        );
      } else if (col.type === 'assessment_answers') {
        baseCol.renderCell = (params) => {
          const answers = parseAssessmentAnswers(params.value);
          const summary = answers.map((answer, index) =>
            `Q${index + 1}: ${String(answer.question_text || answer.question_id || 'Question unavailable')}\nAnswer: ${String(answer.selected_answer || answer.selected_option_id || 'No answer recorded')}`,
          ).join('\n\n');
          return answers.length ? (
            <Tooltip title={<span style={{ whiteSpace: 'pre-line' }}>{summary}</span>} arrow placement="left">
              <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'help' }}>
                {`${answers.length} questions answered — ${String(answers[0].selected_answer || answers[0].selected_option_id || 'Answer recorded')}`}
              </Typography>
            </Tooltip>
          ) : <Typography variant="body2">---</Typography>;
        };
      } else if (col.type === 'textarea') {
        baseCol.renderCell = (params) => {
          const value = params.value == null
            ? ''
            : typeof params.value === 'string'
              ? params.value
              : JSON.stringify(params.value);
          return (
            <Typography
              variant="body2"
              title={value}
              sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}
            >
              {value || '---'}
            </Typography>
          );
        };
      } else if (col.field === 'follow_up_change_count') {
        baseCol.renderCell = (params) => {
          const count = Number(params.value) || 0;
          const label = count === 1 ? '1 time' : `${count} times`;

          if (isPixelEyeLeads && count > 0 && onFollowUpHistoryClick) {
            return (
              <Button
                variant="text"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onFollowUpHistoryClick(params.row);
                }}
                sx={{
                  minWidth: 0,
                  px: 0.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  textUnderlineOffset: '2px',
                }}
              >
                {label}
              </Button>
            );
          }

          return <Typography variant="body2">{label}</Typography>;
        };
      } else {
        baseCol.renderCell = (params) => (
          <Typography variant="body2">{params.value || '---'}</Typography>
        );
      }

      return baseCol;
    });

    // Append Action column dynamically
    cols.push({
      field: 'actions',
      headerName: 'Actions',
      flex: 0.8,
      minWidth: 100,
      sortable: false,
      filterable: false,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <ActionMenu
          onView={() => onView(params.row.id)}
          onEdit={config.readOnly ? undefined : () => onEdit(params.row.id)}
          onRemove={config.readOnly ? undefined : () => onDelete(params.row.id)}
        />
      )
    });

    return cols;
  }, [config.columns, config.readOnly, isPixelEyeLeads, onEdit, onView, onDelete, onInlineUpdate, onFollowUpHistoryClick]);

  return (
    <Box sx={{ width: '100%' }}>
      <DataGrid
        apiRef={apiRef}
        rows={data || []}
        columns={columns}
        loading={isLoading}
        autoHeight
        pageSizeOptions={[10, 25, 50]}
        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        rowHeight={60}
        disableColumnMenu
        disableRowSelectionOnClick
        slots={{ pagination: DataGridFooter }}
        sx={{
          border: 0,
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: 'background.default',
            borderBottom: '1px solid',
            borderColor: 'divider',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            overflow: 'visible',
            textOverflow: 'clip',
            whiteSpace: 'normal',
            fontWeight: 600,
            textTransform: 'uppercase',
            fontSize: '0.75rem',
            letterSpacing: '0.05em',
            color: 'text.secondary',
          },
          '& .MuiDataGrid-row': {
            transition: 'background-color 0.2s',
            '&:hover': {
              backgroundColor: 'action.hover',
            },
          },
          '& .MuiDataGrid-cell': {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
          },
          '& .MuiDataGrid-footerContainer': {
            borderTop: '1px solid',
            borderColor: 'divider',
          }
        }}
      />
    </Box>
  );
};

export default DynamicTable;
