export const ORDER_FIELD_LABELS = {
  address: 'Адрес',
  items: 'Состав заказа',
  total: 'Сумма',
  deliveryDate: 'Дата доставки',
  deliveryTime: 'Время доставки'
};

const pad = (n) => String(n).padStart(2, '0');

export const toDateString = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const addDays = (date, days) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const formatSlots = (slots) => slots.map((s) => `${s.from}–${s.to}`).join(', ');

export function isTimeInSlots(time, slots) {
  const minutes = toMinutes(time);
  return slots.some((slot) => minutes >= toMinutes(slot.from) && minutes <= toMinutes(slot.to));
}

export const splitItems = (text) =>
  text.split('\n').map((line) => line.trim()).filter(Boolean);

export function validateOrder(values, rules, now = new Date()) {
  const errors = {};

  const address = values.address.trim();
  if (!address) {
    errors.address = 'Укажите адрес доставки';
  } else if (!/[a-zа-яё]{2,}/i.test(address) || !/\d/.test(address)) {
    errors.address = 'Адрес должен содержать улицу и номер дома';
  }

  const items = splitItems(values.items);
  if (items.length === 0) {
    errors.items = 'Добавьте хотя бы одно блюдо';
  } else if (items.length > rules.maxItems) {
    errors.items = `Не больше ${rules.maxItems} блюд в одном заказе (сейчас ${items.length})`;
  }

  const total = Number(values.total);
  if (values.total === '' || values.total === null) {
    errors.total = 'Укажите сумму заказа';
  } else if (!Number.isFinite(total) || !Number.isInteger(total)) {
    errors.total = 'Сумма должна быть целым числом';
  } else if (total < rules.minTotal || total > rules.maxTotal) {
    errors.total = `Сумма должна быть от ${rules.minTotal} до ${rules.maxTotal} грн`;
  }

  const today = toDateString(now);
  const lastDay = toDateString(addDays(now, rules.maxDaysAhead));
  if (!values.deliveryDate) {
    errors.deliveryDate = 'Выберите дату доставки';
  } else if (values.deliveryDate < today) {
    errors.deliveryDate = 'Дата доставки не может быть в прошлом';
  } else if (values.deliveryDate > lastDay) {
    errors.deliveryDate = `Заказ можно оформить не более чем на ${rules.maxDaysAhead} дней вперёд`;
  }

  if (!values.deliveryTime) {
    errors.deliveryTime = 'Выберите время доставки';
  } else if (!isTimeInSlots(values.deliveryTime, rules.timeSlots)) {
    errors.deliveryTime = `Доставка возможна только в интервалы: ${formatSlots(rules.timeSlots)}`;
  } else if (
    values.deliveryDate === today &&
    toMinutes(values.deliveryTime) <= now.getHours() * 60 + now.getMinutes()
  ) {
    errors.deliveryTime = 'Это время сегодня уже прошло';
  }

  return errors;
}