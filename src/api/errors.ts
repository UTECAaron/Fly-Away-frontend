import { isAxiosError } from 'axios';

/**
 * El backend devuelve errores como ProblemDetail: { detail: "mensaje legible" }.
 * Esta función extrae ese mensaje de forma segura, con un fallback genérico.
 */
export function extractErrorMessage(error: unknown, fallback = 'Ocurrió un error inesperado.'): string {
  if (isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string' && detail.length > 0) return detail;
    if (error.response?.status === 401) return 'Sesión expirada o credenciales incorrectas.';
    if (!error.response) return 'No se pudo conectar con el backend. Verifica que esté corriendo en localhost:8080.';
  }
  return fallback;
}

/**
 * El endpoint /users/register tiene DOS formatos de error distintos en el backend:
 *
 * 1. Reglas de negocio (email ya registrado, contraseña sin mayúscula/dígito) →
 *    lanzadas como ValidationException → responden como ProblemDetail:
 *    { detail: "Username already exists" } / { detail: "Password has no alphanumeric characters" }
 *
 * 2. Validaciones de Jakarta Bean Validation (@Length, @Pattern, @Email, @NotEmpty
 *    en UserRegisterDTO — ej. contraseña de menos de 8 caracteres, nombre que no
 *    empieza con mayúscula) → lanzadas como MethodArgumentNotValidException →
 *    responden como un STRING plano: "Error en la validación: ...on field 'password'..."
 *    (no tiene la forma { detail: ... }).
 *
 * Esta función distingue ambos casos y devuelve un mensaje específico en español
 * para cada situación, en vez de un mensaje genérico o el texto crudo del backend.
 */
export function parseRegisterError(error: unknown): string {
  if (!isAxiosError(error)) return 'No se pudo completar el registro.';

  if (!error.response) {
    return 'No se pudo conectar con el backend. Verifica que esté corriendo en localhost:8080.';
  }

  const data = error.response.data;

  // Caso 1: ProblemDetail con campo "detail" (reglas de negocio en UserService)
  if (data && typeof data === 'object' && typeof data.detail === 'string') {
    const detail: string = data.detail;
    if (detail.includes('Username already exists')) {
      return 'Ese email ya está registrado. Intenta iniciar sesión o usa otro email.';
    }
    if (detail.includes('Password has no alphanumeric characters')) {
      return 'La contraseña debe incluir al menos una letra mayúscula y un número.';
    }
    return detail;
  }

  // Caso 2: string plano de MethodArgumentNotValidException (Bean Validation)
  const raw = typeof data === 'string' ? data : '';
  if (raw.includes("field 'password'")) {
    return 'La contraseña debe tener al menos 8 caracteres.';
  }
  if (raw.includes("field 'firstName'")) {
    return 'El nombre debe comenzar con una letra mayúscula.';
  }
  if (raw.includes("field 'lastName'")) {
    return 'El apellido debe comenzar con una letra mayúscula.';
  }
  if (raw.includes("field 'email'")) {
    return 'El email no tiene un formato válido.';
  }
  if (raw) {
    return 'Revisa los datos ingresados: ' + raw.replace('Error en la validación: ', '');
  }

  return 'No se pudo completar el registro. Verifica los datos ingresados.';
}

/**
 * Traduce los errores conocidos de POST /flights/book (todos vienen como
 * ValidationException → ProblemDetail con "detail") a mensajes en español,
 * uno por cada regla de negocio del backend:
 * 1. Vuelo pasado, 2. Reservas superpuestas, 3. Sin asientos disponibles.
 */
export function parseBookingError(error: unknown): string {
  if (!isAxiosError(error)) return 'No se pudo completar la reserva.';

  if (!error.response) {
    return 'No se pudo conectar con el backend. Verifica que esté corriendo en localhost:8080.';
  }

  const detail = error.response.data?.detail;
  if (typeof detail === 'string') {
    if (detail.includes('Cannot book a past flight')) {
      return 'No se puede reservar este vuelo: su hora de salida o llegada ya pasó.';
    }
    if (detail.includes('Overlapping flight found')) {
      return 'Ya tienes una reserva que se superpone con el horario de este vuelo.';
    }
    if (detail.includes('Cannot reduce available seats less than zero')) {
      return 'Este vuelo ya no tiene asientos disponibles.';
    }
    return detail;
  }

  if (error.response.status === 401) {
    return 'Debes iniciar sesión para reservar un vuelo.';
  }

  return 'No se pudo completar la reserva.';
}

