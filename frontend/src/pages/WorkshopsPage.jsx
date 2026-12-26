import { useEffect, useState } from 'react';
import { api } from '../services/api';
import WorkshopCard from '../components/WorkshopCard';
import StatusMessage from '../components/StatusMessage';
import { CATEGORY_LABELS } from '../utils/format';

const FILTERS = [
  { value: 'all', label: 'Todos' },
  ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label })),
];

export default function WorkshopsPage() {
  const [workshops, setWorkshops] = useState([]);
  const [status, setStatus] = useState('loading');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    api
      .getWorkshops()
      .then((data) => {
        setWorkshops(data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  const visible = category === 'all' ? workshops : workshops.filter((w) => w.category === category);

  return (
    <section>
      <h1 className="text-3xl font-bold">Talleres</h1>
      <p className="mt-2 text-stone-600">Escoge un taller y reserva tu cupo.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setCategory(filter.value)}
            className={`rounded-full px-4 py-1.5 text-sm ${
              category === filter.value
                ? 'bg-amber-700 text-white'
                : 'border border-stone-300 bg-white text-stone-700 hover:border-amber-700'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {status === 'loading' && <StatusMessage>Cargando talleres...</StatusMessage>}
        {status === 'error' && (
          <StatusMessage type="error">No pudimos cargar los talleres. Intenta de nuevo más tarde.</StatusMessage>
        )}
        {status === 'ready' && visible.length === 0 && (
          <StatusMessage>No hay talleres en esta categoría por ahora.</StatusMessage>
        )}
        {status === 'ready' && visible.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((workshop) => (
              <WorkshopCard key={workshop.id} workshop={workshop} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
