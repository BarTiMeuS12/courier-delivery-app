import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogContentText, DialogTitle, FormControlLabel, IconButton,
  InputAdornment, List, ListItem, ListItemText, Menu, MenuItem, Paper, Stack, Table,
  TableBody, TableCell, TableContainer, TableFooter, TableHead, TablePagination,
  TableRow, TableSortLabel, TextField, Tooltip, Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';

import { couriers } from '../data/users.js';
import {
  ORDER_COLUMNS, filterRows, formatDate, formatMoney, nextSortModel, sortRows
} from '../utils/tableUtils.js';

// заказ / заказа / заказов
function ordersWord(n) {
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return 'заказ';
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 'заказа';
  return 'заказов';
}

// Заказы и статус загрузки приходят из Redux-стора через props (контейнер — AppContent в App.jsx).
// Сортировка, фильтры, страницы, колонки и выделение — состояние интерфейса таблицы, поэтому в useState.
export default function Orders({
  currentUser, orders, status, error,
  onRetry, onTake, onHandOff, onRemove, onRemoveMany, onLogout
}) {
  const navigate = useNavigate();

  const [infoOrder, setInfoOrder] = useState(null);

  // 1. Сортировка: список полей в порядке приоритета
  const [sortModel, setSortModel] = useState([{ field: 'createdAt', direction: 'desc' }]);

  // 2. Страницы
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // 3. Фильтры
  const [filters, setFilters] = useState({ search: '', status: 'all' });

  // 4. Видимые колонки
  const [visibleFields, setVisibleFields] = useState(ORDER_COLUMNS.map((c) => c.field));
  const [columnsMenuAnchor, setColumnsMenuAnchor] = useState(null);

  // 6. Выделенные строки (id заказов)
  const [selected, setSelected] = useState([]);

  // 7. Заказы, ожидающие подтверждения удаления
  const [deleteIds, setDeleteIds] = useState(null);

  // ---------- Вычисляемые данные ----------

  const filtered = useMemo(
    () => filterRows(orders, filters, currentUser.name),
    [orders, filters, currentUser.name]
  );

  const sorted = useMemo(
    () => sortRows(filtered, sortModel, ORDER_COLUMNS),
    [filtered, sortModel]
  );

  // если после удаления или фильтрации страниц стало меньше — остаёмся на последней
  const maxPage = Math.max(0, Math.ceil(sorted.length / rowsPerPage) - 1);
  const currentPage = Math.min(page, maxPage);
  const pageRows = sorted.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);

  const visibleColumns = ORDER_COLUMNS.filter((c) => visibleFields.includes(c.field));

  // 5. Итоги считаются по всем отфильтрованным заказам, а не только по текущей странице
  const totalSum = filtered.reduce((sum, o) => sum + o.total, 0);

  // операции применяются только к выделенным заказам, которые видны с текущим фильтром
  const selectedRows = filtered.filter((o) => selected.includes(o.id));
  const selectedSum = selectedRows.reduce((sum, o) => sum + o.total, 0);
  const selectedFree = selectedRows.filter((o) => o.courier === null);

  // ---------- Обработчики ----------

  function handleLogout() {
    onLogout();
    navigate('/');
  }

  function handleSort(field, event) {
    setSortModel((prev) => nextSortModel(prev, field, event.shiftKey));
  }

  function handleFilterChange(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(0);
  }

  function toggleColumn(field) {
    setVisibleFields((prev) => {
      if (prev.includes(field)) {
        return prev.length > 1 ? prev.filter((f) => f !== field) : prev; // хотя бы одна колонка
      }
      // сохраняем исходный порядок колонок
      return ORDER_COLUMNS.map((c) => c.field).filter((f) => f === field || prev.includes(f));
    });
  }

  function toggleRow(id) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleAll(checked) {
    setSelected(checked ? filtered.map((o) => o.id) : []);
  }

  function handleTakeSelected() {
    selectedFree.forEach((o) => onTake(o.id));
  }

  function handleRefuse(id) {
    onRemove(id);
    setSelected((prev) => prev.filter((x) => x !== id));
  }

  function confirmDelete() {
    onRemoveMany(deleteIds);
    setSelected((prev) => prev.filter((id) => !deleteIds.includes(id)));
    setDeleteIds(null);
  }

  // ---------- Ячейки ----------

  function renderCell(order, field) {
    switch (field) {
      case 'createdAt':
        return formatDate(order.createdAt);
      case 'total':
        return formatMoney(order.total);
      case 'courier':
        if (order.courier === null) return <Chip label="Свободен" color="success" size="small" />;
        if (order.courier === currentUser.name) return <Chip label="У вас" color="primary" size="small" />;
        return <Chip label={`У курьера: ${order.courier}`} size="small" />;
      default:
        return order[field];
    }
  }

  function renderFooterCell(column, index) {
    if (column.field === 'total') return formatMoney(totalSum);
    if (index === 0) {
      const label = `Итого: ${filtered.length} ${ordersWord(filtered.length)}`;
      // если колонка суммы скрыта — показываем сумму здесь
      return visibleFields.includes('total') ? label : `${label} на ${formatMoney(totalSum)}`;
    }
    return '';
  }

  const allSelected = filtered.length > 0 && selectedRows.length === filtered.length;
  const someSelected = selectedRows.length > 0 && !allSelected;

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" component="h1">Текущие заказы</Typography>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <Typography color="text.secondary">Курьер: {currentUser.name}</Typography>
          <Button variant="outlined" onClick={handleLogout}>Выйти</Button>
        </Stack>
      </Stack>

      {(status === 'idle' || status === 'loading') && (
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', py: 4 }}>
          <CircularProgress size={28} />
          <Typography>Загрузка заказов...</Typography>
        </Stack>
      )}

      {status === 'failed' && (
        <Alert
          severity="error"
          action={<Button color="inherit" size="small" onClick={onRetry}>Повторить</Button>}
        >
          {error}
        </Alert>
      )}

      {status === 'succeeded' && (
        <Paper>
          {/* 3. Фильтры и 4. выбор колонок */}
          <Stack direction="row" spacing={2} useFlexGap sx={{ p: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              size="small"
              label="Поиск"
              placeholder="Адрес, блюдо, курьер, №"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              sx={{ flexGrow: 1, minWidth: 220 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>
                  )
                }
              }}
            />

            <TextField
              select
              size="small"
              label="Статус"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              sx={{ minWidth: 170 }}
            >
              <MenuItem value="all">Все</MenuItem>
              <MenuItem value="free">Свободные</MenuItem>
              <MenuItem value="mine">Мои</MenuItem>
              <MenuItem value="others">У других курьеров</MenuItem>
            </TextField>

            <Button
              startIcon={<ViewColumnIcon />}
              onClick={(e) => setColumnsMenuAnchor(e.currentTarget)}
            >
              Колонки
            </Button>

            <Menu
              anchorEl={columnsMenuAnchor}
              open={Boolean(columnsMenuAnchor)}
              onClose={() => setColumnsMenuAnchor(null)}
            >
              {ORDER_COLUMNS.map((column) => (
                <MenuItem key={column.field} dense>
                  <FormControlLabel
                    label={column.label}
                    control={
                      <Checkbox
                        size="small"
                        checked={visibleFields.includes(column.field)}
                        onChange={() => toggleColumn(column.field)}
                      />
                    }
                  />
                </MenuItem>
              ))}
            </Menu>
          </Stack>

          {/* 6. Панель операций с выделенными заказами */}
          {selectedRows.length > 0 && (
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ px: 2, py: 1, flexWrap: 'wrap', alignItems: 'center', bgcolor: 'rgba(216, 27, 96, 0.08)' }}
            >
              <Typography sx={{ flexGrow: 1 }}>
                Выбрано: {selectedRows.length} {ordersWord(selectedRows.length)} на {formatMoney(selectedSum)}
              </Typography>
              <Button size="small" variant="contained" disabled={selectedFree.length === 0} onClick={handleTakeSelected}>
                Взять свободные ({selectedFree.length})
              </Button>
              <Button size="small" onClick={() => setSelected([])}>
                Снять выделение
              </Button>
              <Button
                size="small"
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => setDeleteIds(selectedRows.map((o) => o.id))}
              >
                Удалить выбранные
              </Button>
            </Stack>
          )}

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={(e) => toggleAll(e.target.checked)}
                      slotProps={{ input: { 'aria-label': 'Выбрать все заказы' } }}
                    />
                  </TableCell>

                  {/* 1. Заголовки с сортировкой */}
                  {visibleColumns.map((column) => {
                    const sortIndex = sortModel.findIndex((s) => s.field === column.field);
                    const sortItem = sortModel[sortIndex];

                    return (
                      <TableCell key={column.field} align={column.align}>
                        <TableSortLabel
                          active={Boolean(sortItem)}
                          direction={sortItem ? sortItem.direction : 'asc'}
                          onClick={(e) => handleSort(column.field, e)}
                        >
                          {column.label}
                          {sortItem && sortModel.length > 1 && (
                            <Box component="sup" sx={{ ml: 0.5, fontSize: 10 }}>{sortIndex + 1}</Box>
                          )}
                        </TableSortLabel>
                      </TableCell>
                    );
                  })}

                  <TableCell>Действия</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {pageRows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={visibleColumns.length + 2} align="center" sx={{ py: 4 }}>
                      {orders.length === 0 ? 'Заказов нет' : 'Ничего не найдено'}
                    </TableCell>
                  </TableRow>
                )}

                {pageRows.map((order) => {
                  const isMine = order.courier === currentUser.name;
                  const isFree = order.courier === null;
                  const isSelected = selected.includes(order.id);

                  return (
                    <TableRow key={order.id} hover selected={isSelected}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={isSelected}
                          onChange={() => toggleRow(order.id)}
                          slotProps={{ input: { 'aria-label': `Выбрать заказ ${order.id}` } }}
                        />
                      </TableCell>

                      {visibleColumns.map((column) => (
                        <TableCell key={column.field} align={column.align}>
                          {renderCell(order, column.field)}
                        </TableCell>
                      ))}

                      <TableCell>
                        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
                          {isFree && (
                            <Button variant="contained" size="small" onClick={() => onTake(order.id)}>
                              Взять себе
                            </Button>
                          )}

                          {isMine && (
                            <TextField
                              select
                              size="small"
                              label="Отдать курьеру"
                              value=""
                              onChange={(e) => onHandOff(order.id, e.target.value)}
                              sx={{ minWidth: 160 }}
                            >
                              {couriers
                                .filter((c) => c.name !== currentUser.name)
                                .map((c) => (
                                  <MenuItem key={c.email} value={c.name}>{c.name}</MenuItem>
                                ))}
                            </TextField>
                          )}

                          {isMine && (
                            <Button variant="outlined" color="error" size="small" onClick={() => handleRefuse(order.id)}>
                              Отказаться от заказа
                            </Button>
                          )}

                          <Tooltip title="Информация о заказе">
                            <IconButton size="small" onClick={() => setInfoOrder(order)}>
                              <InfoOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          {/* 7. Удаление одной записи */}
                          <Tooltip title="Удалить заказ">
                            <IconButton size="small" color="error" onClick={() => setDeleteIds([order.id])}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>

              {/* 5. Итоговая строка */}
              <TableFooter>
                <TableRow>
                  <TableCell padding="checkbox" />
                  {visibleColumns.map((column, index) => (
                    <TableCell
                      key={column.field}
                      align={column.align}
                      sx={{ fontWeight: 'bold', color: 'text.primary', fontSize: '0.875rem' }}
                    >
                      {renderFooterCell(column, index)}
                    </TableCell>
                  ))}
                  <TableCell />
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>

          {/* 2. Разбиение на страницы */}
          <TablePagination
            component="div"
            count={sorted.length}
            page={currentPage}
            onPageChange={(e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[5, 10, 25]}
            labelRowsPerPage="Строк на странице:"
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} из ${count}`}
          />
        </Paper>
      )}

      {status === 'succeeded' && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Клик по заголовку — сортировка, Shift + клик — сортировка по нескольким колонкам.
        </Typography>
      )}

      {/* Окно с информацией о заказе */}
      <Dialog open={Boolean(infoOrder)} onClose={() => setInfoOrder(null)} fullWidth maxWidth="xs">
        {infoOrder && (
          <>
            <DialogTitle>Заказ №{infoOrder.id}</DialogTitle>
            <DialogContent>
              <Typography><strong>Дата:</strong> {formatDate(infoOrder.createdAt)}</Typography>
              <Typography><strong>Адрес:</strong> {infoOrder.address}</Typography>
              <Typography><strong>Сумма:</strong> {formatMoney(infoOrder.total)}</Typography>
              <Typography sx={{ mt: 2 }}><strong>Содержимое:</strong></Typography>
              <List dense>
                {infoOrder.items.map((item, i) => (
                  <ListItem key={i}>
                    <ListItemText primary={item} />
                  </ListItem>
                ))}
              </List>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setInfoOrder(null)}>Закрыть</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* 7. Подтверждение удаления */}
      <Dialog open={Boolean(deleteIds)} onClose={() => setDeleteIds(null)}>
        {deleteIds && (
          <>
            <DialogTitle>Удалить {deleteIds.length} {ordersWord(deleteIds.length)}?</DialogTitle>
            <DialogContent>
              <DialogContentText>
                {deleteIds.length === 1
                  ? `Заказ №${deleteIds[0]} будет удалён из списка.`
                  : `Заказы №${deleteIds.join(', №')} будут удалены из списка.`}
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDeleteIds(null)}>Отмена</Button>
              <Button color="error" variant="contained" onClick={confirmDelete}>Удалить</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}