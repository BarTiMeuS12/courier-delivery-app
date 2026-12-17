export const ORDER_COLUMNS = [
  { field: 'id',        label: '№',        type: 'number', align: 'right' },
  { field: 'createdAt', label: 'Дата',     type: 'date' },
  { field: 'address',   label: 'Адрес',    type: 'text' },
  { field: 'total',     label: 'Сумма',    type: 'number', align: 'right' },
  { field: 'courier',   label: 'Статус',   type: 'text' }
];

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

export const formatMoney = (value) => `${value.toLocaleString('ru-RU')} BYN`;

function compareValues(a, b, type) {
  if (type === 'number') {
    return (a ?? 0) - (b ?? 0);
  }
  if (type === 'date') {
    return new Date(a).getTime() - new Date(b).getTime();
  }
  return String(a ?? '').localeCompare(String(b ?? ''), 'ru');
}

export function sortRows(rows, sortModel, columns) {
  if (sortModel.length === 0) return rows;

  return [...rows].sort((a, b) => {
    for (const { field, direction } of sortModel) {
      const column = columns.find((c) => c.field === field);
      const result = compareValues(a[field], b[field], column.type);

      if (result !== 0) {
        return direction === 'asc' ? result : -result;
      }
    }
    return 0;
  });
}

export function nextSortModel(sortModel, field, multi) {
  const current = sortModel.find((s) => s.field === field);

  if (!multi) {
    const direction = current && current.direction === 'asc' && sortModel.length === 1 ? 'desc' : 'asc';
    return [{ field, direction }];
  }

  if (!current) {
    return [...sortModel, { field, direction: 'asc' }];
  }
  if (current.direction === 'asc') {
    return sortModel.map((s) => (s.field === field ? { ...s, direction: 'desc' } : s));
  }
  return sortModel.filter((s) => s.field !== field);
}

export function filterRows(rows, { search, status }, currentUserName) {
  const text = search.trim().toLowerCase();

  return rows.filter((order) => {
    if (status === 'free' && order.courier !== null) return false;
    if (status === 'mine' && order.courier !== currentUserName) return false;
    if (status === 'others' && (order.courier === null || order.courier === currentUserName)) return false;

    if (!text) return true;

    const haystack = [
      order.id,
      order.address,
      order.courier ?? 'свободен',
      ...order.items
    ].join(' ').toLowerCase();

    return haystack.includes(text);
  });
}