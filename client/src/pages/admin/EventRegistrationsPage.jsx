import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import StateView from '../../components/common/StateView';
import StatusBadge from '../../components/common/StatusBadge';
import { REGISTRATION_STATUS } from '../../constants/categories';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../services/eventService';
import { formatDate, initials } from '../../utils/format';

export default function EventRegistrationsPage() {
  const { id } = useParams();
  const event = useFetch(() => eventService.get(id), [id]);
  const { data, loading, error, reload } = useFetch(() => eventService.registrations(id), [id]);

  return (
    <>
      <PageHeader title="Inscritos" subtitle={event.data?.title}
        actions={<Link to="/admin/eventos" className="lx-btn"><i className="bi bi-arrow-left" aria-hidden="true" />Volver a eventos</Link>} />
      <StateView loading={loading} error={error} onRetry={reload} isEmpty={!data?.length} emptyIcon="bi-people" emptyTitle="Aún no hay inscritos" emptyText="Cuando alguien se inscriba, aparecerá en esta lista.">
        <div className="lx-tablewrap">
          <table className="lx-table">
            <caption className="visually-hidden">Participantes inscritos en el evento</caption>
            <thead><tr><th scope="col">Participante</th><th scope="col">Rol</th><th scope="col">Fecha de inscripción</th><th scope="col">Estado</th></tr></thead>
            <tbody>
              {data?.map((r) => (
                <tr key={r.id}>
                  <td><div className="lx-person"><span className="lx-avatar" aria-hidden="true">{initials(r.name.replace(/^(Mg\.|Dr\.|Dra\.|Ing\.)\s+/, ''))}</span><div><strong>{r.name}</strong><small>{r.email}</small></div></div></td>
                  <td>{r.role === 'TEACHER' ? 'Docente' : 'Estudiante'}</td>
                  <td>{formatDate(r.created_at)}</td>
                  <td><StatusBadge config={REGISTRATION_STATUS[r.status]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </StateView>
    </>
  );
}
