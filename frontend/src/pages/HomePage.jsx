import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function HomePage() {
  const [status, setStatus] = useState('Conectando con la API...');

  useEffect(() => {
    api
      .getWorkshops()
      .then((workshops) => setStatus(`API conectada: ${workshops.length} talleres disponibles`))
      .catch(() => setStatus('No se pudo conectar con la API. ¿Está encendido el backend?'));
  }, []);

  return (
    <section>
      <h1 className="text-3xl font-bold">Inicio</h1>
      <p className="mt-4 text-stone-600">{status}</p>
    </section>
  );
}
