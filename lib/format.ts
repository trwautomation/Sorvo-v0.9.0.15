export function formatPrice(amount: string, currencyCode: string = 'EUR'): string {
  const numericAmount = parseFloat(amount);

  if (isNaN(numericAmount)) {
    return amount;
  }

  try {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
    }).format(numericAmount);
  } catch {
    return `€ ${numericAmount.toFixed(2)}`;
  }
}
