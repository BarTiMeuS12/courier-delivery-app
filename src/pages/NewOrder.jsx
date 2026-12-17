import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import {
  Alert, Box, Button, CircularProgress, Paper, Stack, TextField, Typography
} from '@mui/material';

import { DEFAULT_RULES, fetchDeliveryRules } from '../services/rulesService.js';
import {
  ORDER_FIELD_LABELS, addDays, formatSlots, splitItems, toDateString, validateOrder
} from '../validators/orderValidator.js';
import ValidationErrorsDialog from '../components/ValidationErrorsDialog.jsx';

const pad = (n) => String(n).padStart(2, '0');

const nowLocalIso = () => {
  const d = new Date();
  return `${toDateString(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export default function NewOrder({ onAdd }) {
  const navigate = useNavigate();

  const [rules, setRules] = useState(null);
  const [rulesError, setRulesError] = useState('');

  const [dialogErrors, setDialogErrors] = useState([]);

  useEffect(() => {
    let cancelled = false;

    fetchDeliveryRules()
      .then((data) => {
        if (!cancelled) setRules(data);
      })
      .catch((error) => {
        if (cancelled) return;
        setRulesError(`Не удалось загрузить правила доставки (${error.message}). Используются правила по умолчанию.`);
        setRules(DEFAULT_RULES);
      });

    return () => { cancelled = true; };
  }, []);

  const formik = useFormik({
    initialValues: {
      address: '',
      items: '',
      total: '',
      deliveryDate: toDateString(new Date()),
      deliveryTime: ''
    },
    validate: (values) => validateOrder(values, rules ?? DEFAULT_RULES),
    onSubmit: (values) => {
      onAdd({
        address: values.address.trim(),
        items: splitItems(values.items),
        total: Number(values.total),
        createdAt: nowLocalIso(),
        deliveryAt: `${values.deliveryDate}T${values.deliveryTime}:00`
      });
      navigate('/orders');
    }
  });

  async function handleSubmit(e) {
    e.preventDefault();

    const errors = await formik.validateForm();
    formik.setTouched(
      Object.keys(formik.initialValues).reduce((acc, key) => ({ ...acc, [key]: true }), {}),
      false
    );

    if (Object.keys(errors).length > 0) {
      setDialogErrors(
        Object.keys(ORDER_FIELD_LABELS)
          .filter((field) => errors[field])
          .map((field) => ({ label: ORDER_FIELD_LABELS[field], message: errors[field] }))
      );
      return;
    }

    formik.submitForm();
  }

  const fieldProps = (name) => ({
    name,
    label: ORDER_FIELD_LABELS[name],
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: Boolean(formik.touched[name] && formik.errors[name]),
    helperText: formik.touched[name] && formik.errors[name],
    fullWidth: true
  });

  if (!rules) {
    return (
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', py: 4 }}>
        <CircularProgress size={28} />
        <Typography>Загрузка правил доставки...</Typography>
      </Stack>
    );
  }

  const today = toDateString(new Date());
  const lastDay = toDateString(addDays(new Date(), rules.maxDaysAhead));

  return (
    <Paper sx={{ p: 3, maxWidth: 640 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Новый заказ
      </Typography>

      {rulesError && <Alert severity="warning" sx={{ mb: 2 }}>{rulesError}</Alert>}

      <Alert severity="info" sx={{ mb: 3 }}>
        Доставка: {formatSlots(rules.timeSlots)}, не более чем на {rules.maxDaysAhead} дней вперёд.
        Сумма заказа — от {rules.minTotal} до {rules.maxTotal} грн, до {rules.maxItems} блюд.
      </Alert>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2}>
          <TextField
            {...fieldProps('address')}
            required
            placeholder="ул. Ленина, 12, кв. 45"
          />

          <TextField
            {...fieldProps('items')}
            required
            multiline
            minRows={3}
            placeholder={'Каждое блюдо с новой строки\nПицца "Маргарита"\nКола 0.5 л'}
            helperText={(formik.touched.items && formik.errors.items) || 'Каждое блюдо с новой строки'}
          />

          <TextField
            {...fieldProps('total')}
            required
            type="number"
            slotProps={{
              htmlInput: { min: rules.minTotal, max: rules.maxTotal, step: 1 }
            }}
          />

          <Stack direction="row" spacing={2}>
            <TextField
              {...fieldProps('deliveryDate')}
              required
              type="date"
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: today, max: lastDay }
              }}
            />
            <TextField
              {...fieldProps('deliveryTime')}
              required
              type="time"
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { step: 300 }
              }}
            />
          </Stack>

          <Stack direction="row" spacing={2}>
            <Button type="submit" variant="contained" size="large">
              Создать заказ
            </Button>
            <Button size="large" onClick={() => navigate('/orders')}>
              Отмена
            </Button>
          </Stack>
        </Stack>
      </Box>

      <ValidationErrorsDialog
        open={dialogErrors.length > 0}
        errors={dialogErrors}
        onClose={() => setDialogErrors([])}
      />
    </Paper>
  );
}