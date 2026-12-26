const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.error ?? 'Request failed');
    error.status = res.status;
    error.details = data.details ?? [];
    throw error;
  }
  return data;
}

export const api = {
  getWorkshops: () => request('/workshops'),
  getWorkshop: (id) => request(`/workshops/${id}`),
  createWorkshop: (data) => request('/workshops', { method: 'POST', body: JSON.stringify(data) }),
  updateWorkshop: (id, data) => request(`/workshops/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteWorkshop: (id) => request(`/workshops/${id}`, { method: 'DELETE' }),
  getBookings: () => request('/bookings'),
  createBooking: (data) => request('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  deleteBooking: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),
};
