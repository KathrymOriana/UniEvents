import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Brand } from '../../components/layout/PublicLayout';
import { ROLE_HOME } from '../../constants/categories';
import { useAuth } from '../../context/AuthContext';

const DEMO = [['Administrador', 'admin@unievents.edu.pe', 'Admin123!'], ['Estudiante', 'ana@unievents.edu.pe', 'Student123!'], ['Docente', 'luis@unievents.edu.pe', 'Teacher123!']];
const FEATURES = [
  ['bi-calendar-event', 'Organiza tu agenda', 'Eventos, inscripciones y vacantes en un solo lugar.'],
  ['bi-ticket-perforated', 'Inscríbete al instante', 'Confirma tu vacante en segundos y cancela cuando quieras.'],
  ['bi-graph-up-arrow', 'Sigue creciendo', 'Descubre conferencias, talleres y actividades para tu desarrollo.'],
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm();

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const logged = await login(values);
      navigate(location.state?.from?.pathname ?? ROLE_HOME[logged.role], { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <div className="lg">
      <div className="lg-frame">
        <section className="lg-side" aria-labelledby="login-title">
          <Brand light />
          <div className="lg-side__main">
            <h1 id="login-title">Bienvenido de nuevo</h1>
            <p className="lg-lead">Retoma donde lo dejaste y mantén tu vida universitaria en movimiento.</p>
            <ul className="lg-features">
              {FEATURES.map(([icon, title, text]) => (
                <li key={title}><span className="lg-features__ico"><i className={`bi ${icon}`} aria-hidden="true" /></span><div><strong>{title}</strong><p>{text}</p></div></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lg-form" aria-labelledby="form-title">
          <div className="lg-form__box">
            <Link to="/" className="lg-back"><i className="bi bi-arrow-left" aria-hidden="true" /> Volver al inicio</Link>
            <h2 id="form-title">Ingresa a UniEvents</h2>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              {serverError && <div className="alert alert-danger py-2" role="alert">{serverError}</div>}
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Correo institucional</label>
                <input id="email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} autoComplete="username" placeholder="nombre@unievents.edu.pe" {...register('email', { required: 'Ingresa tu correo' })} />
                <div className="invalid-feedback">{errors.email?.message}</div>
              </div>
              <div className="mb-2">
                <label htmlFor="password" className="form-label">Contraseña</label>
                <input id="password" type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} autoComplete="current-password" placeholder="Ingresa tu contraseña" {...register('password', { required: 'Ingresa tu contraseña' })} />
                <div className="invalid-feedback">{errors.password?.message}</div>
              </div>
              <a className="lg-link" href="mailto:unievents@universidad.edu.pe?subject=Recuperar%20contrase%C3%B1a">¿Olvidaste tu contraseña?</a>
              <button className="lg-submit" disabled={isSubmitting}>{isSubmitting ? 'Ingresando…' : 'Iniciar sesión'}<i className="bi bi-arrow-up-right" aria-hidden="true" /></button>
              <p className="lg-foot">¿Aún no tienes cuenta? <a className="lg-link" href="mailto:unievents@universidad.edu.pe?subject=Solicitud%20de%20cuenta">Solicítala a la administración</a></p>
            </form>
            <div className="lg-demo"><span>Cuentas de demostración</span>
              {DEMO.map(([label, email, pass]) => <button key={label} type="button" onClick={() => { setValue('email', email); setValue('password', pass); }}>{label}</button>)}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
