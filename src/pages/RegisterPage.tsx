import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../api/endpoints';
import { parseRegisterError } from '../api/errors';

interface FormState {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

const emptyForm: FormState = { email: '', firstName: '', lastName: '', password: '' };

export default function RegisterPage() {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = (): string | null => {
    if (!form.email.trim()) return 'El email es obligatorio.';
    if (!form.firstName.trim()) return 'El nombre es obligatorio.';
    if (!form.lastName.trim()) return 'El apellido es obligatorio.';
    if (!form.password.trim()) return 'La contraseña es obligatoria.';

    if (!/^[A-Z].+/.test(form.firstName.trim())) {
      return 'El nombre debe comenzar con una letra mayúscula.';
    }
    if (!/^[A-Z].+/.test(form.lastName.trim())) {
      return 'El apellido debe comenzar con una letra mayúscula.';
    }
    if (form.password.length < 8) {
      return 'La contraseña debe tener al menos 8 caracteres.';
    }
    if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      return 'La contraseña debe incluir al menos una letra mayúscula y un número.';
    }

    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await registerUser(form);
      setSuccess('¡Cuenta creada con éxito! Redirigiendo al login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(parseRegisterError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h1>Crear cuenta</h1>
        <p className="muted">Únete a Fly Away Travel y reserva tu próximo vuelo.</p>

        <label>
          Email
          <input type="email" value={form.email} onChange={handleChange('email')} placeholder="alice@example.com" />
        </label>

        <label>
          Nombre
          <input type="text" value={form.firstName} onChange={handleChange('firstName')} placeholder="Alice" />
        </label>

        <label>
          Apellido
          <input type="text" value={form.lastName} onChange={handleChange('lastName')} placeholder="Smith" />
        </label>

        <label>
          Contraseña
          <input type="password" value={form.password} onChange={handleChange('password')} placeholder="Mínimo 8 caracteres, 1 mayúscula, 1 número" />
        </label>

        {error && <div className="alert alert--error">{error}</div>}
        {success && <div className="alert alert--success">{success}</div>}

        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Creando cuenta...' : 'Registrarme'}
        </button>

        <p className="muted">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </div>
  );
}
