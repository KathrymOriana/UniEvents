export const CATEGORIES = {
  academico: { label: 'Académicos', icon: 'bi-mortarboard', a: '#3f2a8c', b: '#7c5ce0' },
  cultural: { label: 'Culturales', icon: 'bi-palette', a: '#c2307f', b: '#ff7a59' },
  deportivo: { label: 'Deportivos', icon: 'bi-trophy', a: '#0f7b8a', b: '#34c4a0' },
  tecnologico: { label: 'Tecnológicos', icon: 'bi-cpu', a: '#25124f', b: '#5b34b5' },
  social: { label: 'Sociales', icon: 'bi-people', a: '#d9622b', b: '#f5a742' },
  voluntariado: { label: 'Voluntariado', icon: 'bi-heart', a: '#2f9e6e', b: '#8bd17c' },
};

export const CATEGORY_PHOTO = { academico: 'conferencia', cultural: 'festival-folclorico', deportivo: 'voley', tecnologico: 'hackathon', social: 'feria-empleo', voluntariado: 'voluntariado' };
export const MODALITIES = { PRESENCIAL: 'Presencial', VIRTUAL: 'Virtual', HIBRIDO: 'Híbrido' };
export const EVENT_STATUS = {
  DRAFT: { label: 'Borrador', tone: 'muted' },
  PUBLISHED: { label: 'Publicado', tone: 'success' },
  CANCELLED: { label: 'Cancelado', tone: 'danger' },
  FINISHED: { label: 'Finalizado', tone: 'warning' },
};
export const REGISTRATION_STATUS = {
  CONFIRMED: { label: 'Inscripción confirmada', tone: 'success' },
  CANCELLED: { label: 'Cancelada', tone: 'danger' },
};
export const ROLE_HOME = { ADMIN: '/admin', STUDENT: '/app', TEACHER: '/app' };
