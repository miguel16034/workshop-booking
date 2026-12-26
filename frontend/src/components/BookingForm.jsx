import { useState } from 'react';
import { api } from '../services/api';
import StatusMessage from './StatusMessage';

const EMPTY_FORM = { customerName: '', email: '', phone: '', seats: 1, dataConsent: false };

function validate(form, maxSeats) {
  const errors = {};
  if (form.customerName.trim().length < 3) {
    errors.customerName = 'Escribe tu nombre completo (mínimo 3 letras).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Escribe un correo válido.';
  }
  if (!/^\d{7,10}$/.test(form.phone)) {
    errors.phone = 'El teléfono debe tener entre 7 y 10 dígitos, sin espacios.';
  }
  if (!Number.isInteger(form.seats) || form.seats < 1 || form.seats > maxSeats) {
    errors.seats = `Puedes reservar entre 1 y ${maxSeats} cupos.`;
  }
  if (!form.dataConsent) {
    errors.dataConsent = 'Debes autorizar el tratamiento de tus datos para reservar.';
  }
  return errors;
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-stone-700">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

const inputClass =
  'mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 focus:border-amber-700 focus:outline-none';

export default function BookingForm({ workshopId, availableSeats, onBooked }) {
  const maxSeats = Math.min(10, availableSeats);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : name === 'seats' ? Number(value) : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setResult(null);

    const validationErrors = validate(form, maxSeats);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await api.createBooking({
        ...form,
        workshopId,
        customerName: form.customerName.trim(),
        email: form.email.trim(),
      });
      setResult({ type: 'success', message: '¡Listo! Tu reserva quedó confirmada.' });
      setForm(EMPTY_FORM);
      onBooked();
    } catch (error) {
      const detail = error.details?.length ? ` (${error.details.join(', ')})` : '';
      setResult({ type: 'error', message: `No pudimos crear la reserva: ${error.message}${detail}` });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Reserva tu cupo</h2>

      <Field label="Nombre completo" error={errors.customerName}>
        <input name="customerName" value={form.customerName} onChange={updateField} className={inputClass} />
      </Field>

      <Field label="Correo electrónico" error={errors.email}>
        <input name="email" type="email" value={form.email} onChange={updateField} className={inputClass} />
      </Field>

      <Field label="Teléfono" error={errors.phone}>
        <input name="phone" inputMode="numeric" value={form.phone} onChange={updateField} className={inputClass} />
      </Field>

      <Field label="Número de cupos" error={errors.seats}>
        <input
          name="seats"
          type="number"
          min="1"
          max={maxSeats}
          value={form.seats}
          onChange={updateField}
          className={inputClass}
        />
      </Field>

      <label className="flex items-start gap-2 text-sm text-stone-600">
        <input name="dataConsent" type="checkbox" checked={form.dataConsent} onChange={updateField} className="mt-1" />
        <span>Autorizo el tratamiento de mis datos personales de acuerdo con la Ley 1581 de 2012.</span>
      </label>
      {errors.dataConsent && <span className="block text-sm text-red-600">{errors.dataConsent}</span>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-amber-700 px-4 py-2.5 font-medium text-white hover:bg-amber-800 disabled:opacity-60"
      >
        {submitting ? 'Reservando...' : 'Confirmar reserva'}
      </button>

      {result && <StatusMessage type={result.type}>{result.message}</StatusMessage>}
    </form>
  );
}
