import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { BUSINESS } from '../config';
import WorkshopCard from '../components/WorkshopCard';

const HIGHLIGHTS = [
  { title: 'Cerámica', text: 'Moldea, pinta y hornea tus propias piezas.' },
  { title: 'Pintura', text: 'Sesiones guiadas para todos los niveles.' },
  { title: 'Manualidades', text: 'Proyectos creativos para disfrutar en grupo.' },
];

export default function HomePage() {
  const [upcoming, setUpcoming] = useState([]);

  useEffect(() => {
    api
      .getWorkshops()
      .then((workshops) => setUpcoming(workshops.slice(0, 3)))
      .catch(() => setUpcoming([]));
  }, []);

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-amber-800 px-6 py-12 text-white sm:px-10">
        <p className="text-sm uppercase tracking-widest text-amber-200">Café creativo</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{BUSINESS.name}</h1>
        <p className="mt-4 max-w-xl text-amber-50">
          Un café para tomarte algo rico mientras creas con tus manos. Reserva tu cupo en nuestros talleres.
        </p>
        <Link
          to="/workshops"
          className="mt-6 inline-block rounded-lg bg-white px-5 py-2.5 font-medium text-amber-800 hover:bg-amber-50"
        >
          Ver talleres
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="font-semibold text-amber-800">{item.title}</h2>
            <p className="mt-1 text-sm text-stone-600">{item.text}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-2xl font-bold">Próximos talleres</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 text-stone-600">Pronto publicaremos nuevas fechas.</p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((workshop) => (
              <WorkshopCard key={workshop.id} workshop={workshop} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
