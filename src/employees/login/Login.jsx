import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { findCourier } from '../../data/users.js';
import { collectHtml5Errors, getHtml5Message } from '../../validators/html5.js';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();

  function handleChange(e, setValue) {
    setValue(e.target.value);
    const input = e.target;

    if (fieldErrors[input.name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        if (input.validity.valid) delete next[input.name];
        else next[input.name] = getHtml5Message(input);
        return next;
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;

    if (!form.checkValidity()) {
      setFieldErrors(collectHtml5Errors(form));
      return;
    }
    setFieldErrors({});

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

      {}
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <TextField
          name="email"
          label="Email"
          type="email"
          required
          value={email}
          onChange={(e) => handleChange(e, setEmail)}
          error={Boolean(fieldErrors.email)}
          helperText={fieldErrors.email}
          fullWidth
          margin="normal"
          slotProps={{
            htmlInput: {
              pattern: '[^@\\s]+@[^@\\s]+\\.[A-Za-z]{2,}',
              title: 'Email должен содержать домен, например name@example.com',
              maxLength: 64
            }
          }}
        />
        <TextField
          name="password"
          label="Пароль"
          type="password"
          required
          value={password}
          onChange={(e) => handleChange(e, setPassword)}
          error={Boolean(fieldErrors.password)}
          helperText={fieldErrors.password}
          fullWidth
          margin="normal"
          slotProps={{ htmlInput: { minLength: 6, maxLength: 32 } }}
        />

        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}

        <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 2 }}>
          Войти
        </Button>
      </Box>
    </Paper>
  );
}