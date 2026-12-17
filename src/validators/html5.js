export function getHtml5Message(input) {
  const v = input.validity;

  if (v.valueMissing) return 'Обязательное поле';
  if (v.typeMismatch) {
    return input.type === 'email' ? 'Введите email в формате name@example.com' : 'Неверный формат';
  }
  if (v.tooShort) return `Минимум ${input.minLength} символов (сейчас ${input.value.length})`;
  if (v.tooLong) return `Максимум ${input.maxLength} символов`;
  if (v.patternMismatch) return input.title || 'Неверный формат';
  if (v.rangeUnderflow) return `Значение должно быть не меньше ${input.min}`;
  if (v.rangeOverflow) return `Значение должно быть не больше ${input.max}`;
  if (v.stepMismatch) return 'Недопустимое значение';
  if (v.badInput) return 'Некорректное значение';

  return input.validationMessage;
}

export function collectHtml5Errors(form) {
  const errors = {};

  Array.from(form.elements).forEach((element) => {
    if (element.name && element.willValidate && !element.validity.valid) {
      errors[element.name] = getHtml5Message(element);
    }
  });

  return errors;
}