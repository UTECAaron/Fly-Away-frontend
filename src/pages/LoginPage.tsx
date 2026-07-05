import { isAxiosError } from 'axios';
import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../api/endpoints';
import { extractErrorMessage } from '../api/errors';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Email y contraseña son obligatorios.');
      return;
    }

    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      login(res.data.token);
      navigate('/search');
    } catch (err) {
      // Nota: el backend responde "Username does not exist" tanto si el
      // usuario no existe como si la contraseña es incorrecta (no distingue
      // los dos casos). Mostramos un mensaje genérico en vez del texto
      // literal del backend, que sería engañoso.
      if (isAxiosError(err) && err.response?.status === 400) {
        setError('Email o contraseña incorrectos.');
      } else {
        setError(extractErrorMessage(err, 'No se pudo iniciar sesión.'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h1>Iniciar sesión</h1>
        <p className="muted">Bienvenido de nuevo a Fly Away Travel.</p>

        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alice@example.com" />
        </label>

        <label>
          Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </label>

        {error && <div className="alert alert--error">{error}</div>}

        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Ingresando...' : 'Iniciar sesión'}
        </button>

        <p className="muted">
          ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
        </p>
      </form>
    </div>
  );
}
