// Shared utility functions
export const formatDate = (date: Date | string): string => {
  return new Date(date).toLocaleDateString();
};

export const formatCurrency = (amount: number, currency = 'PKR'): string => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
  }).format(amount);
};

