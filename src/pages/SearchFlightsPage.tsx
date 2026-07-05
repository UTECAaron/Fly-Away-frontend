import { useState, type FormEvent } from 'react';
import { searchFlights, bookFlight, getBooking } from '../api/endpoints';
import { extractErrorMessage, parseBookingError } from '../api/errors';
import { addStoredBookingId } from '../api/bookingStorage';
import type { Flight, Booking } from '../types';

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
}

// Convierte un valor de <input type="datetime-local"> a ISO-8601 con 'Z',
// como lo espera el backend (ej. 2026-12-01T00:00:00Z)
function toIsoWithZ(localValue: string): string {
  if (!localValue) return '';
  const date = new Date(localValue);
  return date.toISOString();
}

export default function SearchFlightsPage() {
  const [flightNumber, setFlightNumber] = useState('');
  const [airlineName, setAirlineName] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [results, setResults] = useState<Flight[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [bookingMessage, setBookingMessage] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingFlightId, setBookingFlightId] = useState<number | null>(null);
  const [lastBookingId, setLastBookingId] = useState<number | null>(null);
  const [lastBookingDetail, setLastBookingDetail] = useState<Booking | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    setBookingMessage(null);
    setBookingError(null);
    setLoading(true);

    try {
      const params: Record<string, string> = {};
      if (flightNumber.trim()) params.flightNumber = flightNumber.trim();
      if (airlineName.trim()) params.airlineName = airlineName.trim();
      if (dateFrom) params.estDepartureTimeFrom = toIsoWithZ(dateFrom);
      if (dateTo) params.estDepartureTimeTo = toIsoWithZ(dateTo);

      const res = await searchFlights(params);
      setResults(res.data.items);
    } catch (err) {
      setSearchError(extractErrorMessage(err, 'No se pudo buscar vuelos.'));
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (flightId: number) => {
    setBookingMessage(null);
    setBookingError(null);
    setBookingFlightId(flightId);
    setLastBookingDetail(null);
    try {
      const res = await bookFlight({ flightId });
      addStoredBookingId(res.data.id);
      setLastBookingId(res.data.id);
      setBookingMessage(`¡Reserva confirmada! ID de reserva: #${res.data.id}`);
      // Regla de negocio 3: la reserva reduce availableSeats en 1.
      // Reflejamos ese cambio en la tabla sin necesidad de volver a buscar.
      setResults((prev) =>
        prev
          ? prev.map((f) => (f.id === flightId ? { ...f, availableSeats: f.availableSeats - 1 } : f))
          : prev
      );
    } catch (err) {
      setBookingError(parseBookingError(err));
    } finally {
      setBookingFlightId(null);
    }
  };

  // Nice to have: ver detalle de la reserva recién creada (GET /flights/book/{id})
  const handleViewLastBookingDetail = async () => {
    if (!lastBookingId) return;
    setDetailLoading(true);
    try {
      const res = await getBooking(lastBookingId);
      setLastBookingDetail(res.data);
    } catch (err) {
      setBookingError(extractErrorMessage(err, 'No se pudo cargar el detalle de la reserva.'));
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>Buscar vuelos</h1>

      <form className="card search-form" onSubmit={handleSearch}>
        <div className="search-form__row">
          <label>
            Número de vuelo
            <input
              type="text"
              placeholder="ej. LA123"
              value={flightNumber}
              onChange={(e) => setFlightNumber(e.target.value)}
            />
          </label>
          <label>
            Aerolínea
            <input
              type="text"
              placeholder="ej. LATAM"
              value={airlineName}
              onChange={(e) => setAirlineName(e.target.value)}
            />
          </label>
        </div>
        <div className="search-form__row">
          <label>
            Salida desde
            <input type="datetime-local" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </label>
          <label>
            Salida hasta
            <input type="datetime-local" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {searchError && <div className="alert alert--error">{searchError}</div>}
      {bookingMessage && (
        <div className="alert alert--success">
          {bookingMessage}
          {lastBookingId && !lastBookingDetail && (
            <>
              {' '}
              <button className="btn btn--small btn--ghost" onClick={handleViewLastBookingDetail} disabled={detailLoading}>
                {detailLoading ? 'Cargando...' : 'Ver detalle'}
              </button>
            </>
          )}
        </div>
      )}
      {lastBookingDetail && (
        <div className="card booking-detail">
          <p><strong>ID de reserva:</strong> #{lastBookingDetail.id}</p>
          <p><strong>Vuelo:</strong> {lastBookingDetail.flightNumber}</p>
          <p><strong>Salida:</strong> {formatDateTime(lastBookingDetail.estDepartureTime)}</p>
          <p><strong>Llegada:</strong> {formatDateTime(lastBookingDetail.estArrivalTime)}</p>
          <p><strong>Pasajero:</strong> {lastBookingDetail.customerFirstName} {lastBookingDetail.customerLastName}</p>
        </div>
      )}
      {bookingError && <div className="alert alert--error">{bookingError}</div>}

      {results !== null && (
        results.length === 0 ? (
          <div className="card empty-state">
            No encontramos vuelos con esos criterios. Intenta ajustar tu búsqueda.
          </div>
        ) : (
          <div className="card table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Aerolínea</th>
                  <th>Salida</th>
                  <th>Llegada</th>
                  <th>Asientos</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {results.map((flight) => (
                  <tr key={flight.id}>
                    <td>{flight.flightNumber}</td>
                    <td>{flight.airlineName}</td>
                    <td>{formatDateTime(flight.estDepartureTime)}</td>
                    <td>{formatDateTime(flight.estArrivalTime)}</td>
                    <td>{flight.availableSeats}</td>
                    <td>
                      <button
                        className="btn btn--small"
                        onClick={() => handleBook(flight.id)}
                        disabled={bookingFlightId === flight.id || flight.availableSeats <= 0}
                      >
                        {bookingFlightId === flight.id
                          ? 'Reservando...'
                          : flight.availableSeats <= 0
                          ? 'Sin asientos'
                          : 'Reservar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}
