/**
 * Currency utility helpers for Indian Rupee (₹ / INR) formatting
 */

export const formatINR = (amount: number, showDecimals: boolean = true): string => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '₹0.00';
  }
  
  if (!showDecimals) {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
  }

  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

export const formatINRSymbol = (amount: number | string): string => {
  return `₹${amount}`;
};
