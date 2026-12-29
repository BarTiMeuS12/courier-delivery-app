import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import {
  Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  List, ListItem, ListItemText, Paper, Stack, TextField, Typography
} from '@mui/material';

const DEFAULT_RULES = {
  timeSlots: [{ from: '10:00', to: '14:00' }, { from: '15:00', to: '21:30' }],
  minTotal: 15,
  maxTotal: 5000,
  maxDaysAhead: 7
};

const LABELS = {
  address: 'Адрес', items: 'Состав заказа', total: 'Сумма', date: 'Дата доставки', time: 'Время доставки'
};

const localIso = (ms = Date.now()) =>
  new Date(ms - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19);
const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

function validate(values, rules) {
  const errors = {};
  const today = localIso().slice(0, 10);
  const lastDay = localIso(Date.now() + rules.maxDaysAhead * 86400000).slice(0, 10);
  const total = Number(values.total);
  const slots = rules.timeSlots.map((s) => `${s.from}–${s.to}`).join(', ');

  if (!/[а-яёa-z]{2,}.*\d/i.test(values.address)) errors.address = 'Укажите улицу и номер дома';
  if (!values.items.trim()) errors.items = 'Добавьте хотя бы одно блюдо';
  if (!values.total || total < rules.minTotal || total > rules.maxTotal) {
    errors.total = `Сумма должна быть от ${rules.minTotal} до ${rules.maxTotal} грн`;
  }
  if (!values.date || values.date < today || values.date > lastDay) {
    errors.date = `Дата — от сегодня до ${lastDay}`;
  }
  if (!values.time || !rules.timeSlots.some((s) =>
    toMinutes(values.time) >= toMinutes(s.from) && toMinutes(values.time) <= toMinutes(s.to))) {
    errors.time = `Доставка возможна только: ${slots}`;
  }
  return errors;
}

export default function NewOrder({ onAdd }) {
  const navigate = useNavigate();
  const [rules, setRules] = useState(null);
  const [warning, setWarning] = useState('');
  const [dialogErrors, setDialogErrors] = useState(null);

  useEffect(() => {
    fetch('/delivery-rules.json')
      .then((r) => {
        if (!r.ok) throw new Error(`сервер ответил ${r.status}`);
        return r.json();
      })
      .then(setRules)
      .catch((error) => {
        setRules(DEFAULT_RULES);
        setWarning(`Правила не загружены (${error.message}), используются стандартные.`);
      });
  }, []);

  const formik = useFormik({
    initialValues: { address: '', items: '', total: '', date: localIso().slice(0, 10), time: '' },
    validate: (values) => validate(values, rules ?? DEFAULT_RULES),
    onSubmit: (values) => {
      onAdd({
        address: values.address.trim(),
        items: values.items.split('\n').map((s) => s.trim()).filter(Boolean),
        total: Number(values.total),
        createdAt: localIso(),
        deliveryAt: `${values.date}T${values.time}:00`
      });
      navigate('/orders');
    }
  });
  async function handleSubmit(e) {
    e.preventDefault();
    const errors = await formik.validateForm();
    setDialogErrors(Object.keys(errors).length > 0 ? errors : null);
    formik.submitForm();
  }

  const field = (name, props = {}) => (
    <TextField
      name={name} label={LABELS[name]} required fullWidth
      value={formik.values[name]} onChange={formik.handleChange} onBlur={formik.handleBlur}
      error={Boolean(formik.touched[name] && formik.errors[name])}
      helperText={formik.touched[name] && formik.errors[name]}
      {...props}
    />
  );

  if (!rules) {
    return <Stack direction="row" spacing={2}><CircularProgress size={24} /><Typography>Загрузка правил...</Typography></Stack>;
  }

  return (
    <Paper sx={{ p: 3, maxWidth: 600 }}>
      <Typography variant="h4" component="h1" gutterBottom>Новый заказ</Typography>
      {warning && <Alert severity="warning" sx={{ mb: 2 }}>{warning}</Alert>}
      <Alert severity="info" sx={{ mb: 2 }}>
        Доставка: {rules.timeSlots.map((s) => `${s.from}–${s.to}`).join(', ')}, до {rules.maxDaysAhead} дней вперёд,
        сумма от {rules.minTotal} до {rules.maxTotal} рублей.
      </Alert>

      <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
        {field('address', { placeholder: 'ул. Ленина, 12, кв. 45' })}
        {field('items', { multiline: true, minRows: 2, placeholder: 'Каждое блюдо с новой строки' })}
        {field('total', { type: 'number' })}
        <Stack direction="row" spacing={2}>
          {field('date', { type: 'date', slotProps: { inputLabel: { shrink: true } } })}
          {field('time', { type: 'time', slotProps: { inputLabel: { shrink: true } } })}
        </Stack>
        <Stack direction="row" spacing={2}>
          <Button type="submit" variant="contained">Создать заказ</Button>
          <Button onClick={() => navigate('/orders')}>Отмена</Button>
        </Stack>
      </Stack>

      {}
      <Dialog open={Boolean(dialogErrors)} onClose={() => setDialogErrors(null)}>
        <DialogTitle>Проверьте введённые данные</DialogTitle>
        <DialogContent>
          <List dense>
            {Object.entries(dialogErrors ?? {}).map(([name, message]) => (
              <ListItem key={name}><ListItemText primary={LABELS[name]} secondary={message} /></ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setDialogErrors(null)}>Исправить</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
