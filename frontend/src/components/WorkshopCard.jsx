import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, formatDate, formatPrice } from '../utils/format';

export default function WorkshopCard({ workshop }) {
  const isFull = workshop.availableSeats <= 0;

  return (
    <article className="flex flex-col rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
        {CATEGORY_LABELS[workshop.category] ?? workshop.category}
      </span>
      <h2 className="mt-3 text-lg font-semibold">{workshop.name}</h2>
      <p className="mt-1 text-sm text-stone-500">{formatDate(workshop.date)}</p>
      <p className="mt-3 line-clamp-2 text-sm text-stone-600">{workshop.description}</p>

      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="font-semibold">{formatPrice(workshop.price)}</span>
        <span className={isFull ? 'text-sm text-red-600' : 'text-sm text-emerald-700'}>
          {isFull ? 'Sin cupos' : `${workshop.availableSeats} cupos`}
        </span>
      </div>

      <Link
        to={`/workshops/${workshop.id}`}
        className="mt-4 rounded-lg bg-amber-700 px-4 py-2 text-center text-sm font-medium text-white hover:bg-amber-800"
      >
        Ver detalle
      </Link>
    </article>
  );
}
