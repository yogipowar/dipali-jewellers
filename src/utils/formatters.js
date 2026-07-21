export function formatCurrency(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatGrams(value) {
  const num = Number(value) || 0;
  return `${num.toLocaleString('en-IN', { maximumFractionDigits: 3 })} g`;
}

export function formatBalance(value, type) {
  const formatted =
    typeof value === 'number' && value % 1 !== 0
      ? value.toLocaleString('en-IN', { maximumFractionDigits: 3 })
      : (Number(value) || 0).toLocaleString('en-IN');
  return `${formatted} ${String(type || 'dr').toUpperCase()}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
