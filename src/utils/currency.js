export const USD_TO_INR_RATE = 85;
export const FREE_SHIPPING_THRESHOLD_INR = 1999;
export const STANDARD_SHIPPING_INR = 99;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function convertUsdToInr(usdAmount) {
  const numeric = Number(usdAmount);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 0;
  }
  return Math.round(numeric * USD_TO_INR_RATE);
}

export function formatINR(amount) {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? Math.round(numeric) : 0;
  return inrFormatter.format(safeValue);
}

export function calculateShippingINR(subtotal) {
  const numeric = Number(subtotal) || 0;
  if (numeric <= 0 || numeric >= FREE_SHIPPING_THRESHOLD_INR) {
    return 0;
  }
  return STANDARD_SHIPPING_INR;
}
