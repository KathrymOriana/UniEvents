const future = (days) => new Date(Date.now() + days * 86400000).toISOString();

export const events = [
  { id: 1, title: 'Tech Summit UniEvents', description: 'Charlas de IA', category: 'Tecnológicos', category_slug: 'tecnologico', start_at: future(5), location: 'Auditorio Principal', modality: 'PRESENCIAL', capacity: 100, registered: 40, status: 'PUBLISHED', image_url: null },
  { id: 2, title: 'Taller de IA', description: 'Taller práctico', category: 'Académicos', category_slug: 'academico', start_at: future(3), location: 'Laboratorio', modality: 'HIBRIDO', capacity: 3, registered: 3, status: 'PUBLISHED', image_url: '/images/covers/academico.svg' },
];
