import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import StateView from '../../components/common/StateView';
import { useFetch } from '../../hooks/useFetch';
import { adminService } from '../../services/adminService';
import { formatDate, initials } from '../../utils/format';

export default function ParticipantsPage() {
  const { data, loading, error, reload } = useFetch(adminService.participants, []);
  const [showForm, setShowForm] = useState(false);
  const [q, setQ] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: 'STUDENT' } });
  const rows = (data ?? []).filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(q.toLowerCase()));

  const onSubmit = async (values) => {
    try { await adminService.createParticipant(values); toast.success('Participante registrado'); reset({ role: 'STUDENT' }); setShowForm(false); reload(); }
    catch (err) { toast.error(err.message); }
  };

  return (
    <>
      <PageHeader title="Participantes" subtitle="Estudiantes y docentes con acceso a la plataforma."
        actions={<button type="button" className="lx-btn lx-btn--pink" onClick={() => setShowForm((s) => !s)}><i className="bi bi-person-plus" aria-hidden="true" />{showForm ? 'Cerrar' : 'Nuevo participante'}</button>} />
      {showForm && (
        <form className="lx-card mb-3" onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Registrar participante">
          <div className="row g-3">
            <div className="col-md-6"><label htmlFor="p-name" className="form-label">Nombre completo</label>
              <input id="p-name" className={`form-control ${errors.name ? 'is-invalid' : ''}`} {...register('name', { required: 'Ingresa el nombre', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })} />
              <div className="invalid-feedback">{errors.name?.message}</div></div>
            <div className="col-md-6"><label htmlFor="p-email" className="form-label">Correo institucional</label>
              <input id="p-email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} {...register('email', { required: 'Ingresa el correo' })} />
              <div className="invalid-feedback">{errors.email?.message}</div></div>
            <div className="col-md-6"><label htmlFor="p-pass" className="form-label">Contraseña inicial</label>
              <input id="p-pass" type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} {...register('password', { required: 'Ingresa una contraseña', minLength: { value: 8, message: 'Mínimo 8 caracteres' } })} />
              <div className="invalid-feedback">{errors.password?.message}</div></div>
            <div className="col-md-6"><label htmlFor="p-role" className="form-label">Rol</label>
              <select id="p-role" className="form-select" {...register('role')}><option value="STUDENT">Estudiante</option><option value="TEACHER">Docente</option></select></div>
          </div>
          <div className="text-end mt-3"><button className="lx-btn lx-btn--pink" disabled={isSubmitting}>Registrar participante</button></div>
        </form>
      )}
      <StateView loading={loading} error={error} onRetry={reload} isEmpty={!data?.length} emptyIcon="bi-people" emptyTitle="Sin participantes" emptyText="Registra al primero con el botón superior.">
        <div className="lx-toolbar">
          <div className="search-pill"><label htmlFor="p-search" className="visually-hidden">Buscar participante</label><input id="p-search" className="form-control" placeholder="Buscar por nombre o correo…" value={q} onChange={(e) => setQ(e.target.value)} /><i className="bi bi-search" aria-hidden="true" /></div>
          <span className="text-muted" role="status">{rows.length} de {data?.length} participantes</span>
        </div>
        <div className="lx-tablewrap">
          <table className="lx-table">
            <caption className="visually-hidden">Lista de participantes</caption>
            <thead><tr><th scope="col">Participante</th><th scope="col">Rol</th><th scope="col">Inscripciones activas</th><th scope="col">Alta</th></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td><div className="lx-person"><span className="lx-avatar" aria-hidden="true">{initials(p.name.replace(/^(Mg\.|Dr\.|Dra\.|Ing\.)\s+/, ''))}</span><div><strong>{p.name}</strong><small>{p.email}</small></div></div></td>
                  <td><span className="chip">{p.role === 'TEACHER' ? 'Docente' : 'Estudiante'}</span></td>
                  <td>{p.registrations}</td>
                  <td>{formatDate(p.created_at)}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan="4" className="text-center text-muted py-4">Ningún participante coincide con la búsqueda.</td></tr>}
            </tbody>
          </table>
        </div>
      </StateView>
    </>
  );
}
