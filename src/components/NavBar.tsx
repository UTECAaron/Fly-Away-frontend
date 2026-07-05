import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar__brand">✈️ Fly Away</div>
      <nav className="navbar__links">
        {isAuthenticated ? (
          <>
            <NavLink to="/search" className={({ isActive }) => (isActive ? 'active' : '')}>
              Buscar vuelos
            </NavLink>
            <NavLink to="/my-bookings" className={({ isActive }) => (isActive ? 'active' : '')}>
              Mis reservas
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/login" className={({ isActive }) => (isActive ? 'active' : '')}>
              Iniciar sesión
            </NavLink>
            <NavLink to="/register" className={({ isActive }) => (isActive ? 'active' : '')}>
              Registrarme
            </NavLink>
          </>
        )}
      </nav>
      <div className="navbar__user">
        {isAuthenticated && (
          <>
            {user && <span className="navbar__username">Hola, {user.firstName}</span>}
            <button className="btn btn--ghost" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </>
        )}
      </div>
    </header>
  );
}
