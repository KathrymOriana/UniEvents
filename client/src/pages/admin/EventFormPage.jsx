import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import StateView from '../../components/common/StateView';
import { EVENT_STATUS, MODALITIES } from '../../constants/categories';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../services/eventService';
import { toInputValue } from '../../utils/format';

const EMPTY = { title: '', description: '', categoryId: '', startAt: '', location: '', modality: 'PRESENCIAL', capacity: 50, status: 'DRAFT', organizer: '', audience: '', durationMinutes: '' };

function Field({ id, label, error, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">{label}</label>
      {children}
      {error && <div className="invalid-feedback d-block">{error.message}</div>}
    </div>
  );
}

/** Un solo formulario sirve para crear y para editar. */
export default function EventFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const categories = useFetch(eventService.categories, []);
  const current = useFetch(() => (isEditing ? eventService.get(id) : Promise.resolve(null)), [id]);
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: EMPTY });

  useEffect(() => {
    if (current.data) {
      const e = current.data;
      reset({ title: e.title, description: e.description, categoryId: e.category_id, startAt: toInputValue(e.start_at), location: e.location, modality: e.modality, capacity: e.capacity, status: e.status, organizer: e.organizer ?? '', audience: e.audience ?? '', durationMinutes: e.duration_minutes ?? '' });
    }
  }, [current.data, reset]);

  const onSubmit = async (values) => {
    try {
      const body = new FormData();
      Object.entries(values).forEach(([key, value]) => key !== 'image' && body.append(key, value));
      if (values.image?.[0]) body.append('image', values.image[0]);
      isEditing ? await eventService.update(id, body) : await eventService.create(body);
      toast.success(isEditing ? 'Cambios guardados' : 'Evento registrado');
      navigate('/admin/eventos');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const file = watch('image')?.[0];
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : current.data?.image_url ?? null), [file, current.data]);
  const required = { required: 'Este campo es obligatorio' };
  const loading = categories.loading || current.loading;
  const error = categories.error || current.error;

  return (
    <>
      <PageHeader title={isEditing ? 'Editar evento' : 'Nuevo evento'} subtitle="Completa la información. Puedes guardarlo como borrador y publicarlo después." />
      <StateView loading={loading} error={error} onRetry={() => { categories.reload(); current.reload(); }}>
        <form className="panel" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="row g-3">
            <div className="col-lg-8">
              <Field id="title" label="Nombre del evento" error={errors.title}>
                <input id="title" className={`form-control ${errors.title ? 'is-invalid' : ''}`} {...register('title', { ...required, minLength: { value: 3, message: 'Mínimo 3 caracteres' } })} />
              </Field>
              <div className="mb-3">
                <label htmlFor="image" className="form-label">Imagen de portada</label>
                <div className="image-drop">
                  {preview ? <img src={preview} alt="Vista previa de la portada" /> : <span className="text-muted"><i className="bi bi-image fs-3 d-block" aria-hidden="true" />Sin imagen: se usará la portada de la categoría</span>}
                </div>
                <input id="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="form-control mt-2" {...register('image')} />
                <div className="form-text">PNG, JPG, WEBP o GIF · máximo 3 MB · formato horizontal 16:9 recomendado.</div>
              </div>
              <Field id="description" label="Descripción" error={errors.description}>
                <textarea id="description" rows="5" className={`form-control ${errors.description ? 'is-invalid' : ''}`} {...register('description', { ...required, minLength: { value: 10, message: 'Describe el evento con al menos 10 caracteres' } })} />
              </Field>
            </div>
            <div className="col-lg-4">
              <Field id="categoryId" label="Categoría" error={errors.categoryId}>
                <select id="categoryId" className={`form-select ${errors.categoryId ? 'is-invalid' : ''}`} {...register('categoryId', required)}>
                  <option value="">Selecciona…</option>
                  {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field id="status" label="Estado">
                <select id="status" className="form-select" {...register('status')}>
                  {Object.entries(EVENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </Field>
            </div>
            <div className="col-md-6 col-lg-4">
              <Field id="startAt" label="Fecha y hora" error={errors.startAt}>
                <input id="startAt" type="datetime-local" className={`form-control ${errors.startAt ? 'is-invalid' : ''}`} {...register('startAt', required)} />
              </Field>
            </div>
            <div className="col-md-6 col-lg-4">
              <Field id="modality" label="Modalidad">
                <select id="modality" className="form-select" {...register('modality')}>
                  {Object.entries(MODALITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </Field>
            </div>
            <div className="col-md-6 col-lg-4">
              <Field id="capacity" label="Capacidad máxima" error={errors.capacity}>
                <input id="capacity" type="number" min="1" className={`form-control ${errors.capacity ? 'is-invalid' : ''}`} {...register('capacity', { ...required, min: { value: 1, message: 'Debe ser al menos 1' } })} />
              </Field>
            </div>
            <div className="col-md-6">
              <Field id="location" label="Lugar o enlace" error={errors.location}>
                <input id="location" className={`form-control ${errors.location ? 'is-invalid' : ''}`} {...register('location', required)} />
              </Field>
            </div>
          </div>
          <div className="row g-3 mt-0">
            <div className="col-md-4"><Field id="organizer" label="Organiza" error={errors.organizer}><input id="organizer" className="form-control" maxLength={120} placeholder="Ej.: Facultad de Ingeniería" {...register('organizer')} /></Field></div>
            <div className="col-md-5"><Field id="audience" label="Dirigido a" error={errors.audience}><input id="audience" className="form-control" maxLength={160} placeholder="Ej.: Estudiantes y docentes de Ingeniería" {...register('audience')} /></Field></div>
            <div className="col-md-3"><Field id="durationMinutes" label="Duración (minutos)" error={errors.durationMinutes}><input id="durationMinutes" type="number" min="15" className={`form-control ${errors.durationMinutes ? 'is-invalid' : ''}`} {...register('durationMinutes', { min: { value: 15, message: 'Mínimo 15 minutos' } })} /></Field></div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-2">
            <button type="button" className="btn btn-outline-primary" onClick={() => navigate('/admin/eventos')}>Cancelar</button>
            <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Registrar evento'}</button>
          </div>
        </form>
      </StateView>
    </>
  );
}
