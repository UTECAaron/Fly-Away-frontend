import api from './client';
import type {
  RegisterPayload,
  LoginPayload,
  LoginResponse,
  CurrentUser,
  FlightSearchResponse,
  FlightSearchParams,
  NewBookingPayload,
  NewIdResponse,
  Booking,
} from '../types';

export const registerUser = (payload: RegisterPayload) =>
  api.post<NewIdResponse>('/users/register', payload);

export const loginUser = (payload: LoginPayload) =>
  api.post<LoginResponse>('/auth/login', payload);

export const getCurrentUser = () => api.get<CurrentUser>('/users/current');

export const searchFlights = (params: FlightSearchParams) =>
  api.get<FlightSearchResponse>('/flights/search', { params });

export const bookFlight = (payload: NewBookingPayload) =>
  api.post<NewIdResponse>('/flights/book', payload);

export const getBooking = (id: number) =>
  api.get<Booking>(`/flights/book/${id}`);
