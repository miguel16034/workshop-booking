const STYLES = {
  info: 'bg-stone-100 text-stone-700',
  error: 'bg-red-50 text-red-700',
  success: 'bg-emerald-50 text-emerald-700',
};

export default function StatusMessage({ type = 'info', children }) {
  return (
    <p role={type === 'error' ? 'alert' : 'status'} className={`rounded-lg px-4 py-3 text-sm ${STYLES[type]}`}>
      {children}
    </p>
  );
}
