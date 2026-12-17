import { Avatar, Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';

export default function ShowEmployee({ employees }) {
  if (employees.length === 0) {
    return <Typography color="text.secondary">Сотрудники не найдены.</Typography>;
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: 2
      }}
    >
      {employees.map((employee) => (
        <Card key={employee.id}>
          <CardContent>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 1 }}>
              <Avatar sx={{ bgcolor: 'primary.main' }}>{employee.name[0]}</Avatar>
              <Typography variant="h6" component="h2">{employee.name}</Typography>
            </Stack>

            <Typography color="text.secondary" sx={{ mb: 1 }}>
              {employee.email}
            </Typography>

            <Chip label={employee.position} size="small" />
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}