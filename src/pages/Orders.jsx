import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, List, ListItem, ListItemText, MenuItem, Paper, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography
} from '@mui/material';
import { couriers } from '../data/users.js';

export default function Orders({
  currentUser, orders, status, error,
  onRetry, onTake, onHandOff, onRemove, onLogout
}) {
  const [infoOrder, setInfoOrder] = useState(null);
  const navigate = useNavigate();

  function handleLogout() {
    onLogout();
    navigate('/');
  }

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
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Адрес</TableCell>
                <TableCell>Статус</TableCell>
                <TableCell>Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3}>Заказов нет</TableCell>
                </TableRow>
              )}

              {orders.map(order => {
                const isMine = order.courier === currentUser.name;
                const isFree = order.courier === null;

                return (
                  <TableRow key={order.id}>
                    <TableCell>{order.address}</TableCell>
                    <TableCell>
                      {isFree && <Chip label="Свободен" color="success" size="small" />}
                      {isMine && <Chip label="У вас" color="primary" size="small" />}
                      {!isFree && !isMine && (
                        <Chip label={`У курьера: ${order.courier}`} size="small" />
                      )}
                    </TableCell>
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
                            label="Отдать другому курьеру"
                            value=""
                            onChange={e => onHandOff(order.id, e.target.value)}
                            sx={{ minWidth: 220 }}
                          >
                            {couriers
                              .filter(c => c.name !== currentUser.name)
                              .map(c => (
                                <MenuItem key={c.email} value={c.name}>
                                  {c.name}
                                </MenuItem>
                              ))}
                          </TextField>
                        )}

                        {isMine && (
                          <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            onClick={() => onRemove(order.id)}
                          >
                            Отказаться от заказа
                          </Button>
                        )}

                        <Button size="small" onClick={() => setInfoOrder(order)}>
                          Информация о заказе
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={Boolean(infoOrder)} onClose={() => setInfoOrder(null)} fullWidth maxWidth="xs">
        {infoOrder && (
          <>
            <DialogTitle>Заказ №{infoOrder.id}</DialogTitle>
            <DialogContent>
              <Typography><strong>Адрес:</strong> {infoOrder.address}</Typography>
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
    </Box>
  );
}