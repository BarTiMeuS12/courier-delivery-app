import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';

import { couriers } from '../data/users.js';
import ShowEmployee from './components/ShowEmployee.jsx';

export default function Employees({ orders }) {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    setEmployees(couriers.map(({ name, email }) => ({ name, email })));
  }, []);

  const rows = employees.map((e) => ({
    ...e,
    orders: orders.filter((o) => o.courier === e.name).length
  }));

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>Сотрудники</Typography>
      <ShowEmployee employees={rows} />
    </Box>
  );
}
