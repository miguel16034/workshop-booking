import { useState } from 'react';
import { CATEGORY_LABELS } from '../utils/format';

function toLocalInput(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function buildInitialForm(workshop) {
  return {
    name: workshop?.name ?? '',
    description: workshop?.description ?? '',
    category: workshop?.category ?? 'ceramics',
    price: workshop?.price ?? '',
    date: toLocalInput(workshop?.date),
    capacity: workshop?.capacity ?? '',
  };
}

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 3) {
    errors.name = 'Mínimo 3 caracteres.';
  }
  if (form.description.trim().length < 10) {
    errors.description = 'Mínimo 10 caracteres.';
  }
  if (form.price === '' || !Number.isInteger(Number(form.price)) || Number(form.price) < 0) {
    errors.price = 'Escribe un precio válido en pesos, sin puntos.';
  }
  if (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 1) {
    errors.capacity = 'La capacidad debe ser de al menos 1 persona.';
  }
  if (!form.date) {
    errors.date = 'Escoge la fecha y la hora.';
  } else if (new Date(form.date) <= new Date()) {
    errors.date = 'La fecha debe ser futura.';
  }
  return errors;
}

const inputClass =
  'mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 focus:border-amber-700 focus:outline-none';

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-stone-700">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-red-600">{error}</span>}
    </label>
  );
}

export default function WorkshopForm({ initial, onSubmit, onCancel }) {
  const isEditing = Boolean(initial);
  const [form, setForm] = useState(() => buildInitialForm(initial));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');

    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        capacity: Number(form.capacity),
        date: new Date(form.date).toISOString(),
      });
      if (!isEditing) setForm(buildInitialForm(null));
    } catch (error) {
      const detail = error.details?.length ? ` (${error.details.join(', ')})` : '';
      setServerError(`${error.message}${detail}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
      <h2 className="text-lg font-semibold">{isEditing ? 'Editar taller' : 'Nuevo taller'}</h2>

      <Field label="Nombre" error={errors.name}>
        <input name="name" value={form.name} onChange={updateField} className={inputClass} />
      </Field>

      <Field label="Descripción" error={errors.description}>
        <textarea name="description" rows="3" value={form.description} onChange={updateField} className={inputClass} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Categoría" error={errors.category}>
          <select name="category" value={form.category} onChange={updateField} className={inputClass}>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Precio (COP)" error={errors.price}>
          <input name="price" type="number" min="0" value={form.price} onChange={updateField} className={inputClass} />
        </Field>

        <Field label="Fecha y hora" error={errors.date}>
          <input name="date" type="datetime-local" value={form.date} onChange={updateField} className={inputClass} />
        </Field>

        <Field label="Capacidad" error={errors.capacity}>
          <input name="capacity" type="number" min="1" value={form.capacity} onChange={updateField} className={inputClass} />
        </Field>
      </div>

      {serverError && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 rounded-lg bg-amber-700 px-4 py-2.5 font-medium text-white hover:bg-amber-800 disabled:opacity-60"
        >
          {submitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear taller'}
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-stone-300 px-4 py-2.5 text-stone-700 hover:bg-stone-100"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
