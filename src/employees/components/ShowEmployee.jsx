import { useState } from 'react';
import {
  Paper, Table, TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow, TableSortLabel
} from '@mui/material';

const COLUMNS = [
  { field: 'name', label: 'Имя' },
  { field: 'email', label: 'Email' },
  { field: 'orders', label: 'Заказов в работе', numeric: true }
];

export default function ShowEmployee({ employees }) {
  const [sort, setSort] = useState({ field: 'name', asc: true });

  const sorted = [...employees].sort((a, b) => {
    const x = a[sort.field];
    const y = b[sort.field];
    const result = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'ru');
    return sort.asc ? result : -result;
  });

  const toggleSort = (field) =>
    setSort((s) => ({ field, asc: s.field === field ? !s.asc : true }));

  const totalOrders = employees.reduce((sum, e) => sum + e.orders, 0);

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            {COLUMNS.map((c) => (
              <TableCell key={c.field} align={c.numeric ? 'right' : 'left'}>
                <TableSortLabel
                  active={sort.field === c.field}
                  direction={sort.asc ? 'asc' : 'desc'}
                  onClick={() => toggleSort(c.field)}
                >
                  {c.label}
                </TableSortLabel>
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {sorted.map((e) => (
            <TableRow key={e.email} hover>
              <TableCell>{e.name}</TableCell>
              <TableCell>{e.email}</TableCell>
              <TableCell align="right">{e.orders}</TableCell>
            </TableRow>
          ))}
        </TableBody>

        <TableFooter>
          <TableRow>
            <TableCell colSpan={2} sx={{ fontWeight: 'bold', color: 'text.primary' }}>
              Итого (сотрудников: {employees.length})
            </TableCell>
            <TableCell align="right" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
              {totalOrders}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </TableContainer>
  );
}
