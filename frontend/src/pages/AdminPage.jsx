import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import WorkshopForm from '../components/WorkshopForm';
import StatusMessage from '../components/StatusMessage';
import { CATEGORY_LABELS, formatDate, formatPrice } from '../utils/format';

export default function AdminPage() {
  const [workshops, setWorkshops] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loadError, setLoadError] = useState(false);

  const loadData = useCallback(() => {
    Promise.all([api.getWorkshops(), api.getBookings()])
      .then(([workshopList, bookingList]) => {
        setWorkshops(workshopList);
        setBookings(bookingList);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSave(data) {
    if (editing) {
      await api.updateWorkshop(editing.id, data);
      setNotice({ type: 'success', message: 'Taller actualizado.' });
      setEditing(null);
    } else {
      await api.createWorkshop(data);
      setNotice({ type: 'success', message: 'Taller creado.' });
    }
    loadData();
  }

  function startEditing(workshop) {
    setNotice(null);
    setEditing(workshop);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteWorkshop(workshop) {
    const confirmed = window.confirm(`¿Eliminar "${workshop.name}"? También se eliminarán sus reservas.`);
    if (!confirmed) return;
    try {
      await api.deleteWorkshop(workshop.id);
      if (editing?.id === workshop.id) setEditing(null);
      setNotice({ type: 'success', message: 'Taller eliminado.' });
      loadData();
    } catch (error) {
      setNotice({ type: 'error', message: `No se pudo eliminar: ${error.message}` });
    }
  }

  async function handleDeleteBooking(booking) {
    const confirmed = window.confirm(`¿Cancelar la reserva de ${booking.customerName}?`);
    if (!confirmed) return;
    try {
      await api.deleteBooking(booking.id);
      setNotice({ type: 'success', message: 'Reserva cancelada.' });
      loadData();
    } catch (error) {
      setNotice({ type: 'error', message: `No se pudo cancelar: ${error.message}` });
    }
  }

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Administrar</h1>
        <p className="mt-2 text-stone-600">Gestiona los talleres y las reservas del café.</p>
      </div>

      {notice && <StatusMessage type={notice.type}>{notice.message}</StatusMessage>}
      {loadError && (
        <StatusMessage type="error">No se pudieron cargar los datos. ¿Está encendido el backend?</StatusMessage>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <WorkshopForm
            key={editing?.id ?? 'new'}
            initial={editing}
            onSubmit={handleSave}
            onCancel={() => setEditing(null)}
          />
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold">Talleres ({workshops.length})</h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-100 text-stone-600">
                <tr>
                  <th className="px-4 py-3">Taller</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Cupos</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {workshops.map((workshop) => (
                  <tr key={workshop.id} className="border-t border-stone-100">
                    <td className="px-4 py-3">
                      <p className="font-medium">{workshop.name}</p>
                      <p className="text-stone-500">
                        {CATEGORY_LABELS[workshop.category]} · {formatPrice(workshop.price)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-stone-600">{formatDate(workshop.date)}</td>
                    <td className="px-4 py-3">
                      {workshop.bookedSeats}/{workshop.capacity}
                    </td>
                    <td className="space-x-3 whitespace-nowrap px-4 py-3 text-right">
                      <button type="button" onClick={() => startEditing(workshop)} className="text-amber-800 hover:underline">
                        Editar
                      </button>
                      <button type="button" onClick={() => handleDeleteWorkshop(workshop)} className="text-red-600 hover:underline">
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
                {workshops.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-4 py-6 text-center text-stone-500">
                      Todavía no hay talleres.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold">Reservas ({bookings.length})</h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-100 text-stone-600">
              <tr>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Taller</th>
                <th className="px-4 py-3">Cupos</th>
                <th className="px-4 py-3">Reservado el</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-t border-stone-100">
                  <td className="px-4 py-3">
                    <p className="font-medium">{booking.customerName}</p>
                    <p className="text-stone-500">
                      {booking.email} · {booking.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3">{booking.workshop?.name}</td>
                  <td className="px-4 py-3">{booking.seats}</td>
                  <td className="px-4 py-3 text-stone-600">{formatDate(booking.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => handleDeleteBooking(booking)} className="text-red-600 hover:underline">
                      Cancelar
                    </button>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-stone-500">
                    Todavía no hay reservas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
