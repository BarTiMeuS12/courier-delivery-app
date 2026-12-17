export const DEFAULT_RULES = {
  timeSlots: [
    { from: '10:00', to: '14:00' },
    { from: '15:00', to: '21:30' }
  ],
  minTotal: 20,
  maxTotal: 1000,
  maxDaysAhead: 7,
  maxItems: 10
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchDeliveryRules() {
  await delay(500);

  const response = await fetch('/delivery-rules.json');

  if (!response.ok) {
    throw new Error(`сервер ответил ${response.status}`);
  }

  return response.json();
}