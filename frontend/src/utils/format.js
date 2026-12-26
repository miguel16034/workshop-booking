export const CATEGORY_LABELS = {
  ceramics: 'Cerámica',
  painting: 'Pintura',
  crafts: 'Manualidades',
};

export function formatPrice(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(isoDate) {
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(isoDate));
}
