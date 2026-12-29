import { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Box, Button, Container, Stack, Typography } from '@mui/material';

import store from './store/store';
import { setUser, logoutUser } from './store/action/authActions';
import { assignCourier, removeOrders, addOrder, fetchOrders } from './store/action/ordersActions';

import Login from './employees/login/Login.jsx';
import Orders from './pages/Orders.jsx';
import NewOrder from './pages/NewOrder.jsx';
import Employees from './employees/Employees.jsx';
import CourierGame from './game/CourierGame.jsx';

function AppContent() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const orders = useSelector((state) => state.orders);

  useEffect(() => {
    if (user && orders.status === 'idle') dispatch(fetchOrders());
  }, [user, orders.status, dispatch]);

  const privatePage = (page) => (user ? page : <Navigate to="/" replace />);

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      {user && (
        <Stack direction="row" spacing={1} sx={{ mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button component={Link} to="/orders">Заказы</Button>
          <Button component={Link} to="/employees">Сотрудники</Button>
          <Button component={Link} to="/game">Мини-игра</Button>
          <Box sx={{ flexGrow: 1 }} />
          <Typography color="text.secondary">Курьер: {user.name}</Typography>
          <Button variant="outlined" onClick={() => dispatch(logoutUser())}>Выйти</Button>
        </Stack>
      )}

      <Routes>
        <Route
          path="/"
          element={user
            ? <Navigate to="/orders" replace />
            : <Login onLogin={({ password, ...courier }) => dispatch(setUser(courier))} />}
        />
        <Route
          path="/orders"
          element={privatePage(
            <Orders
              user={user}
              orders={orders}
              onRetry={() => dispatch(fetchOrders())}
              onAssign={(id, courier) => dispatch(assignCourier({ id, courier }))}
              onRemove={(ids) => dispatch(removeOrders(ids))}
            />
          )}
        />
        <Route
          path="/orders/new"
          element={privatePage(<NewOrder onAdd={(order) => dispatch(addOrder(order))} />)}
        />
        <Route path="/employees" element={privatePage(<Employees orders={orders.list} />)} />
        <Route path="/game" element={privatePage(<CourierGame />)} />
      </Routes>
    </Container>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
