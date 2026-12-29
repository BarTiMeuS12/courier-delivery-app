import { useState } from 'react';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { findCourier } from '../../data/users.js';

function html5Message(input) {
  const v = input.validity;
  if (v.valueMissing) return 'Обязательное поле';
  if (v.typeMismatch || v.patternMismatch) return 'Введите email в формате name@example.com';
  if (v.tooShort) return `Минимум ${input.minLength} символов`;
  return input.validationMessage;
}

export default function Login({ onLogin }) {
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;

    if (!form.checkValidity()) {
      const found = {};
      for (const input of form.elements) {
        if (input.name && !input.validity.valid) found[input.name] = html5Message(input);
      }
      setErrors(found);
      return;
    }

    const courier = findCourier(form.email.value.trim(), form.password.value);
    if (courier) onLogin(courier);
    else setLoginError('Неверный email или пароль');
  }

  const clearError = (e) => setErrors((prev) => ({ ...prev, [e.target.name]: '' }));

  return (
    <Paper sx={{ maxWidth: 400, mx: 'auto', mt: 8, p: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>Вход</Typography>

      {}
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <TextField
          name="email" label="Email" type="email" required fullWidth margin="normal"
          onChange={clearError}
          error={Boolean(errors.email)} helperText={errors.email}
          slotProps={{ htmlInput: { pattern: '[^@\\s]+@[^@\\s]+\\.[A-Za-z]{2,}' } }}
        />
        <TextField
          name="password" label="Пароль" type="password" required fullWidth margin="normal"
          onChange={clearError}
          error={Boolean(errors.password)} helperText={errors.password}
          slotProps={{ htmlInput: { minLength: 6 } }}
        />

        {loginError && <Alert severity="error" sx={{ mt: 1 }}>{loginError}</Alert>}

        <Button type="submit" variant="contained" size="large" fullWidth sx={{ mt: 2 }}>Войти</Button>
      </Box>
    </Paper>
  );
}
