import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import BookingForm from '../components/BookingForm';
import StatusMessage from '../components/StatusMessage';
import { CATEGORY_LABELS, formatDate, formatPrice } from '../utils/format';

export default function WorkshopDetailPage() {
  const { id } = useParams();
  const [workshop, setWorkshop] = useState(null);
  const [status, setStatus] = useState('loading');

  const loadWorkshop = useCallback(() => {
    api
      .getWorkshop(id)
      .then((data) => {
        setWorkshop(data);
        setStatus('ready');
      })
      .catch((error) => setStatus(error.status === 404 ? 'not-found' : 'error'));
  }, [id]);

  useEffect(() => {
    loadWorkshop();
  }, [loadWorkshop]);

  if (status === 'loading') return <StatusMessage>Cargando taller...</StatusMessage>;
  if (status === 'not-found') return <StatusMessage type="error">Este taller no existe.</StatusMessage>;
  if (status === 'error') return <StatusMessage type="error">No pudimos cargar el taller.</StatusMessage>;

  const isFull = workshop.availableSeats <= 0;

  return (
    <section>
      <Link to="/workshops" className="text-sm text-amber-800 hover:underline">
        ← Volver a talleres
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-5">
        <div className="md:col-span-3">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
            {CATEGORY_LABELS[workshop.category] ?? workshop.category}
          </span>
          <h1 className="mt-3 text-3xl font-bold">{workshop.name}</h1>
          <p className="mt-2 text-stone-500">{formatDate(workshop.date)}</p>
          <p className="mt-6 leading-relaxed text-stone-700">{workshop.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-white p-5 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-stone-500">Precio</dt>
              <dd className="font-semibold">{formatPrice(workshop.price)}</dd>
            </div>
            <div>
              <dt className="text-sm text-stone-500">Capacidad</dt>
              <dd className="font-semibold">{workshop.capacity} personas</dd>
            </div>
            <div>
              <dt className="text-sm text-stone-500">Cupos disponibles</dt>
              <dd className={isFull ? 'font-semibold text-red-600' : 'font-semibold text-emerald-700'}>
                {workshop.availableSeats}
              </dd>
            </div>
          </dl>
        </div>

        <div className="md:col-span-2">
          {isFull ? (
            <StatusMessage type="error">Este taller ya no tiene cupos disponibles.</StatusMessage>
          ) : (
            <BookingForm
              workshopId={workshop.id}
              availableSeats={workshop.availableSeats}
              onBooked={loadWorkshop}
            />
          )}
        </div>
      </div>
    </section>
  );
}
