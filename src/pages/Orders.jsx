import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography
} from '@mui/material';
import {
  DataGrid, GridActionsCellItem, GridFooter, gridFilteredSortedRowEntriesSelector,
  gridFilteredSortedRowIdsSelector, useGridApiContext, useGridApiRef, useGridSelector
} from '@mui/x-data-grid';
import { ruRU } from '@mui/x-data-grid/locales';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import DeleteIcon from '@mui/icons-material/Delete';
import InfoIcon from '@mui/icons-material/InfoOutlined';

import { couriers } from '../data/users.js';

const localeText = {
  ...ruRU.components.MuiDataGrid.defaultProps.localeText,
  paginationDisplayedRows: ({ from, to, count }) => `${from}–${to} из ${count}`
};

const money = (value) => `${value.toLocaleString('ru-RU')} руб`;
const date = (iso) => new Date(iso).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });

function TotalFooter() {
  const apiRef = useGridApiContext();
  const rows = useGridSelector(apiRef, gridFilteredSortedRowEntriesSelector);
  const total = rows.reduce((sum, row) => sum + row.model.total, 0);

  return (
    <Stack direction="row" sx={{ alignItems: 'center', borderTop: 1, borderColor: 'divider' }}>
      <Typography sx={{ px: 2, fontWeight: 'bold' }}>
        Итого: {rows.length} шт. на {money(total)}
      </Typography>
      <GridFooter sx={{ flexGrow: 1, border: 'none' }} />
    </Stack>
  );
}

export default function Orders({ user, orders, onRetry, onAssign, onRemove }) {
  const apiRef = useGridApiRef();
  const [selection, setSelection] = useState({ type: 'include', ids: new Set() });
  const [infoOrder, setInfoOrder] = useState(null);
  const [deleteIds, setDeleteIds] = useState(null);

  const selectedIds = () => (selection.type === 'include'
    ? [...selection.ids]
    : gridFilteredSortedRowIdsSelector(apiRef).filter((id) => !selection.ids.has(id)));

  const columns = [
    { field: 'id', headerName: '№', type: 'number', width: 70 },
    { field: 'createdAt', headerName: 'Дата', type: 'dateTime', width: 150, valueGetter: (v) => new Date(v), valueFormatter: (v) => date(v) },
    { field: 'address', headerName: 'Адрес', flex: 1, minWidth: 200 },
    { field: 'total', headerName: 'Сумма', type: 'number', width: 120, valueFormatter: (v) => money(v) },
    {
      field: 'courier', headerName: 'Статус', width: 150,
      valueGetter: (v) => v ?? 'Свободен',
      renderCell: ({ row }) => {
        if (row.courier === null) return <Chip label="Свободен" color="success" size="small" />;
        if (row.courier === user.name) return <Chip label="У вас" color="primary" size="small" />;
        return <Chip label={row.courier} size="small" />;
      }
    },
    {
      field: 'actions', type: 'actions', headerName: 'Действия', width: 110,
      getActions: ({ row }) => [
        <GridActionsCellItem key="info" icon={<InfoIcon />} label="Информация" onClick={() => setInfoOrder(row)} />,
        ...(row.courier === null
          ? [<GridActionsCellItem key="take" icon={<CheckIcon />} label="Взять себе" onClick={() => onAssign(row.id, user.name)} />]
          : []),
        ...(row.courier === user.name
          ? [
              ...couriers.filter((c) => c.name !== user.name).map((c) => (
                <GridActionsCellItem key={c.email} label={`Отдать: ${c.name}`} showInMenu onClick={() => onAssign(row.id, c.name)} />
              )),
              <GridActionsCellItem key="refuse" label="Отказаться от заказа" showInMenu onClick={() => onRemove([row.id])} />
            ]
          : [])
      ]
    }
  ];

  return (
    <Box>
      <Stack direction="row" spacing={2} sx={{ mb: 2, alignItems: 'center', flexWrap: 'wrap' }}>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>Заказы</Typography>
        <Button variant="contained" startIcon={<AddIcon />} component={Link} to="/orders/new">
          Новый заказ
        </Button>
        <Button color="error" variant="outlined" startIcon={<DeleteIcon />} onClick={() => {
          const ids = selectedIds();
          if (ids.length > 0) setDeleteIds(ids);
        }}>
          Удалить выбранные
        </Button>
      </Stack>

      {orders.status === 'failed' && (
        <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={onRetry}>Повторить</Button>}>
          Не удалось загрузить заказы: {orders.error}
        </Alert>
      )}

      <DataGrid
        apiRef={apiRef}
        rows={orders.list}
        columns={columns}
        loading={orders.status === 'idle' || orders.status === 'loading'}
        autoHeight
        showToolbar
        checkboxSelection
        disableRowSelectionOnClick
        rowSelectionModel={selection}
        onRowSelectionModelChange={setSelection}
        pageSizeOptions={[5, 10, 25]}
        initialState={{
          pagination: { paginationModel: { pageSize: 5 } },
          sorting: { sortModel: [{ field: 'createdAt', sort: 'desc' }] }
        }}
        slots={{ footer: TotalFooter }}
        localeText={localeText}
        sx={{ bgcolor: 'background.paper' }}
      />

      {}
      <Dialog open={Boolean(infoOrder)} onClose={() => setInfoOrder(null)} fullWidth maxWidth="xs">
        <DialogTitle>Заказ №{infoOrder?.id}</DialogTitle>
        <DialogContent>
          {infoOrder && (
            <>
              <Typography>Дата: {date(infoOrder.createdAt)}</Typography>
              {infoOrder.deliveryAt && <Typography>Доставка: {date(infoOrder.deliveryAt)}</Typography>}
              <Typography>Адрес: {infoOrder.address}</Typography>
              <Typography>Сумма: {money(infoOrder.total)}</Typography>
              <Typography>Состав: {infoOrder.items.join(', ')}</Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInfoOrder(null)}>Закрыть</Button>
        </DialogActions>
      </Dialog>

      {}
      <Dialog open={Boolean(deleteIds)} onClose={() => setDeleteIds(null)}>
        <DialogTitle>Удалить выбранные заказы ({deleteIds?.length})?</DialogTitle>
        <DialogContent>№ {deleteIds?.join(', ')}</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteIds(null)}>Отмена</Button>
          <Button color="error" variant="contained" onClick={() => {
            onRemove(deleteIds);
            setSelection({ type: 'include', ids: new Set() });
            setDeleteIds(null);
          }}>
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
