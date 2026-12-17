import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';

import { couriers } from '../data/users.js';
import ShowEmployee from './components/ShowEmployee.jsx';

export default function Employees() {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const list = couriers.map(({ password, ...courier }) => ({
      ...courier,
      id: courier.email,
      position: 'Курьер'
    }));

    setEmployees(list);
  }, []);

  return (
    <Box component="section">
      <Typography variant="h4" component="h1" sx={{ mb: 2 }}>
        Сотрудники
      </Typography>

      <ShowEmployee employees={employees} />
    </Box>
  );
}