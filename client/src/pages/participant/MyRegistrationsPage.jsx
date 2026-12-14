import { useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PageHeader from '../../components/common/PageHeader';
import RegistrationItem from '../../components/common/RegistrationItem';
import StateView from '../../components/common/StateView';
import { useFetch } from '../../hooks/useFetch';
import { registrationService } from '../../services/registrationService';

const TABS = [
  { key: 'active', label: 'Activas', test: (r) => r.status === 'CONFIRMED' && new Date(r.start_at) > new Date() },
  { key: 'past', label: 'Pasadas', test: (r) => r.status === 'CONFIRMED' && new Date(r.start_at) <= new Date() },
  { key: 'cancelled', label: 'Canceladas', test: (r) => r.status === 'CANCELLED' },
];

export default function MyRegistrationsPage() {
  const { data, loading, error, reload } = useFetch(registrationService.mine, []);
  const [tab, setTab] = useState('active');
  const [toCancel, setToCancel] = useState(null);
  const current = TABS.find((t) => t.key === tab);
  const items = (data ?? []).filter(current.test);

  const confirmCancel = async () => {
    try {
      await registrationService.cancel(toCancel.id);
      toast.success('Inscripción cancelada');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToCancel(null);
    }
  };

  return (
    <>
      <PageHeader title="Mis inscripciones" subtitle="Consulta el estado de tus eventos registrados." />
      <div className="d-flex flex-wrap gap-2 mb-4" role="tablist">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={`chip chip--link border-0 ${tab === t.key ? 'is-active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label} ({(data ?? []).filter(t.test).length})
          </button>
        ))}
      </div>
      <StateView loading={loading} error={error} onRetry={reload} isEmpty={!items.length} emptyIcon="bi-ticket-perforated"
        emptyTitle="Nada por aquí" emptyText="Cuando te inscribas en un evento, lo verás en esta lista.">
        <div className="d-grid gap-3">{items.map((r) => <RegistrationItem key={r.id} registration={r} onCancel={setToCancel} />)}</div>
      </StateView>
      <ConfirmDialog open={!!toCancel} title="¿Cancelar tu inscripción?" confirmLabel="Sí, cancelar"
        message={`Liberarás tu vacante en "${toCancel?.title}". Podrás volver a inscribirte si aún hay cupos.`}
        onConfirm={confirmCancel} onCancel={() => setToCancel(null)} />
    </>
  );
}
