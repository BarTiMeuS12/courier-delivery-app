import { useCallback, useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Box, Button, Container } from '@mui/material';

import store from './store/store';
import { setUser, logoutUser } from './store/action/authActions';
import { takeOrder, handOffOrder, removeOrder, removeOrders, addOrder, fetchOrders } from './store/action/ordersActions';
import { levelFinished, resetRecords } from './store/action/gameActions';

import Login from './employees/login/Login.jsx';
import Orders from './pages/Orders.jsx';
import NewOrder from './pages/NewOrder.jsx';
import Employees from './employees/Employees.jsx';
import CourierGame from './game/CourierGame.jsx';

function AppContent() {
  const dispatch = useDispatch();

  const currentUser = useSelector((state) => state.auth.user);
  const orders = useSelector((state) => state.orders.list);
  const ordersStatus = useSelector((state) => state.orders.status);
  const ordersError = useSelector((state) => state.orders.error);
  const game = useSelector((state) => state.game);

  useEffect(() => {
    if (currentUser && ordersStatus === 'idle') {
      dispatch(fetchOrders());
    }
  }, [currentUser, ordersStatus, dispatch]);

  const handleLogin = ({ password, ...user }) => {
    dispatch(setUser(user));
  };

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const handleTake = (id) => {
    dispatch(takeOrder({ id, courier: currentUser.name }));
  };

  const handleHandOff = (id, courier) => {
    if (!courier) return;
    dispatch(handOffOrder({ id, courier }));
  };

  const handleRemove = (id) => {
    dispatch(removeOrder(id));
  };

  const handleRemoveMany = (ids) => {
    dispatch(removeOrders(ids));
  };

  const handleAdd = (order) => {
    dispatch(addOrder(order));
  };

  const handleRetry = () => {
    dispatch(fetchOrders());
  };

  const handleLevelFinished = useCallback((level, time) => {
    dispatch(levelFinished({ level, time }));
  }, [dispatch]);

  const handleResetRecords = () => {
    dispatch(resetRecords());
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Routes>
        <Route
          path="/"
          element={
            currentUser
              ? <Navigate to="/orders" replace />
              : <Login onLogin={handleLogin} />
          }
        />

        <Route
          path="/orders"
          element={
            currentUser ? (
              <>
                <Box component="nav" sx={{ mb: 2 }}>
                  <Button component={Link} to="/employees">Сотрудники</Button>
                  <Button component={Link} to="/game">Мини-игра</Button>
                </Box>

                <Orders
                  currentUser={currentUser}
                  orders={orders}
                  status={ordersStatus}
                  error={ordersError}
                  onRetry={handleRetry}
                  onTake={handleTake}
                  onHandOff={handleHandOff}
                  onRemove={handleRemove}
                  onRemoveMany={handleRemoveMany}
                  onLogout={handleLogout}
                />
              </>
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/orders/new"
          element={
            currentUser
              ? <NewOrder onAdd={handleAdd} />
              : <Navigate to="/" replace />
          }
        />

        <Route
          path="/game"
          element={
            currentUser ? (
              <Box component="main">
                <Box component="nav" sx={{ mb: 2 }}>
                  <Button component={Link} to="/orders">Вернуться к заказам</Button>
                </Box>

                <CourierGame
                  bestTimes={game.bestTimes}
                  unlockedLevel={game.unlockedLevel}
                  onFinish={handleLevelFinished}
                  onResetRecords={handleResetRecords}
                />
              </Box>
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/employees"
          element={
            currentUser ? (
              <Box component="main">
                <Box component="nav" sx={{ mb: 2 }}>
                  <Button component={Link} to="/orders">Вернуться к заказам</Button>
                </Box>

                <Employees />
              </Box>
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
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