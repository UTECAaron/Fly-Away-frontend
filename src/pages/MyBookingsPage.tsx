import { Fragment, useEffect, useState } from 'react';
import { getBooking } from '../api/endpoints';
import { getStoredBookingIds } from '../api/bookingStorage';
import { extractErrorMessage } from '../api/errors';
import type { Booking } from '../types';

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    const ids = getStoredBookingIds();
    if (ids.length === 0) {
      setLoading(false);
      return;
    }

    Promise.allSettled(ids.map((id) => getBooking(id)))
      .then((results) => {
        const ok = results
          .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof getBooking>>> => r.status === 'fulfilled')
          .map((r) => r.value.data);
        setBookings(ok);
        if (ok.length < ids.length) {
          setError('Algunas reservas guardadas ya no están disponibles.');
        }
      })
      .catch((err) => setError(extractErrorMessage(err, 'No se pudieron cargar tus reservas.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <h1>Mis reservas</h1>

      {loading && <p className="muted">Cargando reservas...</p>}
      {error && <div className="alert alert--error">{error}</div>}

      {!loading && bookings.length === 0 && (
        <div className="card empty-state">
          Todavía no tienes reservas. Ve a <strong>Buscar vuelos</strong> para reservar tu primer vuelo.
        </div>
      )}

      {bookings.length > 0 && (
        <div className="card table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Vuelo</th>
                <th>Fecha de salida</th>
                <th>Reservado el</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <Fragment key={booking.id}>
                  <tr>
                    <td>{booking.flightNumber}</td>
                    <td>{formatDateTime(booking.estDepartureTime)}</td>
                    <td>{formatDateTime(booking.bookingDate)}</td>
                    <td>
                      <button
                        className="btn btn--small btn--ghost"
                        onClick={() => setExpandedId(expandedId === booking.id ? null : booking.id)}
                      >
                        {expandedId === booking.id ? 'Ocultar' : 'Ver detalle'}
                      </button>
                    </td>
                  </tr>
                  {expandedId === booking.id && (
                    <tr className="detail-row">
                      <td colSpan={4}>
                        <div className="booking-detail">
                          <p><strong>ID de reserva:</strong> #{booking.id}</p>
                          <p><strong>Llegada estimada:</strong> {formatDateTime(booking.estArrivalTime)}</p>
                          <p><strong>Pasajero:</strong> {booking.customerFirstName} {booking.customerLastName}</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
