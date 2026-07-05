# Fly Away Travel — Frontend

Frontend en React + TypeScript + Vite para la API de reserva de vuelos Fly Away (CS2031 - Semana 14).

## Nota sobre CORS

El backend proporcionado **no tiene configurado CORS** y no debe modificarse. Para evitar que el navegador bloquee las peticiones, este frontend usa el **proxy de desarrollo de Vite** (ver `vite.config.ts`): el navegador solo habla con `localhost:5173` (mismo origen) y Vite reenvía las peticiones `/users`, `/auth`, `/flights` y `/cleanup` hacia `localhost:8080` por detrás, donde no aplica restricción de CORS (comunicación servidor-a-servidor).

Por eso el cliente Axios (`src/api/client.ts`) usa una `baseURL` relativa en vez de `http://localhost:8080` directamente.

⚠️ Este proxy solo funciona en modo desarrollo (`npm run dev`).

## Cómo correrlo

1. Asegúrate de tener el backend corriendo en `http://localhost:8080`:
   ```bash
   # en la carpeta del backend
   ./mvnw spring-boot:run
   ```
2. Instala dependencias y levanta el frontend:
   ```bash
   npm install
   npm run dev
   ```
3. Abre `http://localhost:5173`.

## Funcionalidades implementadas

- **Registro** (`POST /users/register`): validación de campos vacíos, muestra errores del backend, redirige al login al finalizar.
- **Login** (`POST /auth/login`): guarda el JWT en `localStorage`, muestra el nombre del usuario autenticado (`GET /users/current`).
- **Búsqueda de vuelos** (`GET /flights/search`): filtro por número de vuelo, aerolínea y rango de fechas de salida. Tabla de resultados y mensaje amigable si no hay resultados.
- **Reserva de vuelos** (`POST /flights/book`): solo visible para usuarios autenticados, muestra el ID de reserva o el error del backend (vuelo pasado, horario superpuesto, etc).
- **Mis reservas** (`GET /flights/book/{id}`): lista las reservas guardadas en `localStorage`, con vista de detalle expandible.
- **Logout y rutas protegidas**: limpia el token y redirige al login si se intenta acceder a `/search` o `/my-bookings` sin sesión.

## Estructura

```
src/
├── api/           # cliente Axios, endpoints, manejo de errores, storage de reservas
├── components/     # NavBar, ProtectedRoute
├── context/        # AuthContext (token + usuario actual)
├── pages/          # RegisterPage, LoginPage, SearchFlightsPage, MyBookingsPage
├── types/          # tipos TypeScript compartidos
├── App.tsx         # definición de rutas
└── main.tsx        # punto de entrada
```
