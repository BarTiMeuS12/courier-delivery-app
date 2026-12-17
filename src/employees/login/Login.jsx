import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { findCourier } from '../../data/users.js';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();

    const courier = findCourier(email.trim(), password);
    if (!courier) {
      setError('Неверный email или пароль');
      return;
    }

    setError('');
    onLogin(courier);
    navigate('/orders');
  }

  return (
    <Paper elevation={3} sx={{ maxWidth: 400, mx: 'auto', mt: 8, p: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Добро пожаловать
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Войдите, чтобы начать работу
      </Typography>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          fullWidth
          margin="normal"
        />
        <TextField
          label="Пароль"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          fullWidth
          margin="normal"
        />

        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}

        <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 2 }}>
          Войти
        </Button>
      </Box>
    </Paper>
  );
}