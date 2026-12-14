import { readFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';
import { pool } from './pool.js';

const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');

const categories = [
  ['Académicos', 'academico'], ['Culturales', 'cultural'], ['Deportivos', 'deportivo'],
  ['Tecnológicos', 'tecnologico'], ['Sociales', 'social'], ['Voluntariado', 'voluntariado'],
];
const users = [
  ['Patricia Salazar Ramos', 'admin@unievents.edu.pe', 'Admin123!', 'ADMIN', 340],
  ['Ana Lucía Torres Mamani', 'ana@unievents.edu.pe', 'Student123!', 'STUDENT', 150],
  ['Luis Alberto Paredes Cáceres', 'luis@unievents.edu.pe', 'Teacher123!', 'TEACHER', 220],
];
const people = [
  ['María Fernanda Quispe Huamán', 'S'], ['José Carlos Mamani Condori', 'S'], ['Valeria Sofía Rojas Cáceres', 'S'], ['Diego Alonso Cornejo Salas', 'S'],
  ['Camila Andrea Valdivia Ponce', 'S'], ['Renzo Miguel Zegarra Álvarez', 'S'], ['Lucía Alejandra Chávez Paredes', 'S'], ['Mateo Sebastián Huanca Flores', 'S'],
  ['Daniela Nicole Vargas Linares', 'S'], ['Gabriel Eduardo Núñez Taco', 'S'], ['Fiorella Estefany Apaza Ramos', 'S'], ['Sebastián Andrés Delgado Ortiz', 'S'],
  ['Mg. Rosa Elena Calderón Bustamante', 'T'], ['Dr. Ernesto Rafael Béjar Salinas', 'T'], ['Ing. Carla Beatriz Medina Arce', 'T'], ['Abel Jesús Ccama Layme', 'S'],
  ['Karina Milagros Puma Yucra', 'S'], ['Joaquín Mauricio Ayala Mendoza', 'S'], ['Mg. Hugo Armando Tejada Rivera', 'T'], ['Nathaly Paola Ticona Cuba', 'S'],
  ['Bruno Alexander Lazo Gutiérrez', 'S'], ['Andrea Lucero Sánchez Cuadros', 'S'], ['Ricardo Manuel Bernal Neira', 'S'], ['Dra. Sofía Isabel Moscoso Pinto', 'T'],
];
const emailOf = (name) => {
  const [first, surname] = name.replace(/^(Mg\.|Dr\.|Dra\.|Ing\.)\s+/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(' ');
  return `${first}.${surname}@unievents.edu.pe`;
};
// [título, categoría, días desde hoy, hora, lugar, modalidad, aforo, estado, imagen, descripción]
const events = [
  ['Congreso de Ingeniería de Software y Transformación Digital', 'tecnologico', 5, 9, 'Auditorio Magno', 'PRESENCIAL', 450, 'PUBLISHED', 'congreso-software', 'Dos jornadas con ponentes de la industria sobre arquitectura de software, ciberseguridad, datos e inteligencia artificial aplicada. Incluye una sesión de networking con empresas del sector.'],
  ['Feria de Empleo y Prácticas Profesionales 2027', 'social', 7, 10, 'Explanada Central del Campus', 'PRESENCIAL', 1200, 'PUBLISHED', 'feria-empleo', 'Más de treinta organizaciones presentan sus ofertas de prácticas y primer empleo. Lleva tu CV impreso y participa en las entrevistas rápidas.'],
  ['Festival de Música y Danzas Folclóricas', 'cultural', 9, 17, 'Anfiteatro Universitario', 'PRESENCIAL', 800, 'PUBLISHED', 'festival-folclorico', 'Presentaciones de los elencos de danza, la tuna universitaria y colectivos de música andina, con feria gastronómica regional durante toda la tarde.'],
  ['Campeonato Interfacultades de Vóley', 'deportivo', 12, 16, 'Coliseo Universitario', 'PRESENCIAL', 600, 'PUBLISHED', 'voley', 'Final del torneo interfacultades en las categorías damas y varones. Entrada liberada para la comunidad universitaria previa inscripción.'],
  ['Taller de Inteligencia Artificial aplicada a la Docencia', 'tecnologico', 3, 15, 'Laboratorio de Cómputo 3', 'HIBRIDO', 40, 'PUBLISHED', 'taller-ia', 'Taller práctico para diseñar sílabos, rúbricas y actividades con herramientas de IA generativa, con criterios de uso ético. Se requiere laptop.'],
  ['Conferencia Magistral: Innovación y Sostenibilidad en la Ingeniería', 'academico', 2, 17, 'Aula Magna', 'PRESENCIAL', 300, 'PUBLISHED', 'conferencia', 'La Dra. Carmen Villanueva presenta casos de ingeniería sostenible en la macro región sur, seguida de un espacio de preguntas con los asistentes.'],
  ['Jornada de Reforestación y Voluntariado Ambiental', 'voluntariado', 15, 8, 'Campus Norte – Área Verde', 'PRESENCIAL', 120, 'PUBLISHED', 'voluntariado', 'Siembra de especies nativas y limpieza de áreas verdes del campus. Se entregan herramientas, guantes y refrigerio; trae ropa cómoda y protector solar.'],
  ['Seminario de Redacción y Publicación de Artículos Científicos', 'academico', 20, 10, 'Sala de Conferencias Virtual', 'VIRTUAL', 150, 'DRAFT', 'seminario', 'Estructura del artículo, revistas indexadas, citación y ética de la publicación. Dirigido a estudiantes de últimos ciclos y tesistas.'],
  ['Hackathon Universitario 2026: Soluciones para la Ciudad', 'tecnologico', -10, 9, 'Laboratorio de Cómputo 1', 'PRESENCIAL', 80, 'FINISHED', 'hackathon', 'Maratón de 24 horas en la que equipos multidisciplinarios prototiparon soluciones a retos de movilidad, residuos y seguridad ciudadana.'],
  ['Cine Foro: Documentales Peruanos Contemporáneos', 'cultural', 4, 18, 'Sala de Proyecciones', 'PRESENCIAL', 90, 'PUBLISHED', 'cine-foro', 'Proyección de dos documentales seguida de un conversatorio con sus directores sobre memoria, identidad y territorio.'],
  ['Torneo de Ajedrez Intercarreras', 'deportivo', 6, 14, 'Salón de Usos Múltiples', 'PRESENCIAL', 64, 'PUBLISHED', 'ajedrez', 'Torneo por sistema suizo a siete rondas. Se otorgan medallas a los tres primeros puestos y certificado de participación.'],
  ['Charla de Salud Mental y Bienestar Estudiantil', 'social', 8, 11, 'Auditorio de Ciencias de la Salud', 'HIBRIDO', 200, 'PUBLISHED', 'salud-mental', 'Estrategias para manejar el estrés académico y organizar tu tiempo, a cargo del equipo de psicología de Bienestar Universitario.'],
  ['Simposio de Investigación en Ciencias de la Salud', 'academico', 18, 9, 'Auditorio de Ciencias de la Salud', 'PRESENCIAL', 250, 'PUBLISHED', 'simposio', 'Presentación de proyectos de investigación de pregrado y posgrado, con mesas temáticas y comité evaluador externo.'],
  ['Maratón de Programación Competitiva', 'tecnologico', 22, 8, 'Laboratorio de Cómputo 2', 'PRESENCIAL', 100, 'PUBLISHED', 'maraton', 'Competencia por equipos de tres integrantes con problemas de algoritmos. Los ganadores representarán a la universidad a nivel nacional.'],
];

const TEMPLATES = {
  conf: [[0, 'Acreditación y bienvenida'], [.1, 'Inauguración'], [.2, 'Ponencia central'], [.5, 'Pausa y networking'], [.6, 'Panel de expertos'], [.85, 'Preguntas y cierre']],
  workshop: [[0, 'Presentación y objetivos'], [.15, 'Demostración guiada'], [.45, 'Práctica en grupos'], [.8, 'Puesta en común y cierre']],
  show: [[0, 'Apertura de puertas'], [.1, 'Palabras de bienvenida'], [.2, 'Presentaciones artísticas'], [.85, 'Cierre y agradecimientos']],
  sport: [[0, 'Calentamiento y bienvenida'], [.12, 'Semifinales'], [.55, 'Gran final'], [.9, 'Premiación']],
  volunteer: [[0, 'Reunión y charla de seguridad'], [.1, 'Entrega de herramientas'], [.2, 'Jornada de reforestación'], [.85, 'Refrigerio y cierre']],
  fair: [[0, 'Apertura de stands'], [.2, 'Entrevistas rápidas'], [.6, 'Charlas de empleabilidad'], [.9, 'Cierre']],
};
// imagen: [organiza, dirigido a, duración (min), plantilla de programa, ponentes]
const EXTRA = {
  'congreso-software': ['Facultad de Ingeniería de Sistemas', 'Estudiantes y docentes de Ingeniería, Computación y carreras afines', 480, 'conf', [['Mg. Rodrigo Valdivia Ponce', 'Arquitecto de software'], ['Ing. Lucía Benavides Cano', 'Líder de ciberseguridad'], ['Dr. Martín Escobedo Lira', 'Investigador en inteligencia artificial']]],
  'feria-empleo': ['Oficina de Empleabilidad y Egresados', 'Estudiantes de últimos ciclos y egresados', 360, 'fair', []],
  'festival-folclorico': ['Dirección de Cultura y Extensión', 'Comunidad universitaria y público en general', 300, 'show', [['Elenco Universitario de Danzas', 'Danzas andinas'], ['Tuna Universitaria', 'Música tradicional']]],
  voley: ['Dirección de Deportes', 'Comunidad universitaria', 240, 'sport', []],
  'taller-ia': ['Centro de Innovación Educativa', 'Docentes de todas las facultades', 180, 'workshop', [['Dra. Sofía Moscoso Pinto', 'Especialista en tecnología educativa']]],
  conferencia: ['Vicerrectorado Académico', 'Estudiantes, docentes e investigadores', 150, 'conf', [['Dra. Carmen Villanueva Rojas', 'Ingeniera ambiental, consultora en sostenibilidad']]],
  voluntariado: ['Oficina de Responsabilidad Social', 'Estudiantes y personal universitario', 300, 'volunteer', []],
  seminario: ['Escuela de Posgrado', 'Tesistas y estudiantes de últimos ciclos', 180, 'workshop', [['Dr. Ernesto Béjar Salinas', 'Editor de revistas científicas']]],
  hackathon: ['Facultad de Ingeniería de Sistemas', 'Estudiantes de todas las carreras', 1440, 'workshop', []],
  'cine-foro': ['Dirección de Cultura y Extensión', 'Comunidad universitaria', 150, 'show', []],
  ajedrez: ['Dirección de Deportes', 'Estudiantes de pregrado', 360, 'sport', []],
  'salud-mental': ['Bienestar Universitario', 'Estudiantes de todas las carreras', 90, 'workshop', [['Ps. Karina Puma Yucra', 'Psicóloga de Bienestar Universitario']]],
  simposio: ['Facultad de Ciencias de la Salud', 'Investigadores, docentes y estudiantes de posgrado', 420, 'conf', [['Dr. Jorge Medina Valdivia', 'Presidente del comité científico']]],
  maraton: ['Facultad de Ingeniería de Sistemas', 'Estudiantes de Ingeniería y Computación', 300, 'sport', []],
};
const agendaOf = (kind, minutes) => TEMPLATES[kind].map(([f, title]) => ({ offset: Math.round((f * minutes) / 5) * 5, title }));

try {
  await pool.query(schema);
  for (const [name, slug] of categories) await pool.query('INSERT INTO categories(name,slug) VALUES($1,$2)', [name, slug]);
  for (const [name, email, pass, role, age] of users) {
    await pool.query("INSERT INTO users(name,email,password_hash,role,created_at) VALUES($1,$2,$3,$4, now() - ($5 * interval '1 day'))", [name, email, bcrypt.hashSync(pass, 10), role, age]);
  }
  for (const [n, [title, slug, days, hour, location, modality, capacity, status, image, description]] of events.entries()) {
    await pool.query(
      `INSERT INTO events(title,description,category_id,start_at,location,modality,capacity,status,image_url,created_by,created_at,organizer,audience,duration_minutes,agenda,speakers)
       VALUES($1,$2,(SELECT id FROM categories WHERE slug=$3::text), date_trunc('day', now()) + $4 * interval '1 day' + $5 * interval '1 hour', $6,$7,$8,$9,$10,1, now() - ($11 * interval '1 day'),
              $12,$13,$14,$15::jsonb,$16::jsonb)`,
      [title, description, slug, days, hour, location, modality, capacity, status, `/images/events/${image}.jpg`, 20 + ((n * 37) % 300),
        EXTRA[image][0], EXTRA[image][1], EXTRA[image][2], JSON.stringify(agendaOf(EXTRA[image][3], EXTRA[image][2])),
        JSON.stringify(EXTRA[image][4].map(([name, role]) => ({ name, role })))],
    );
  }
  await pool.query('INSERT INTO registrations(user_id,event_id) VALUES (2,5),(3,5),(2,1),(2,3)');
  const demoHash = bcrypt.hashSync('Student123!', 10);
  const open = [1, 2, 3, 4, 6, 7, 9, 10, 11, 12, 13];
  for (const [i, [name, kind]] of people.entries()) {
    const { rows: [u] } = await pool.query("INSERT INTO users(name,email,password_hash,role,created_at) VALUES($1,$2,$3,$4, now() - ($5 * interval '1 day')) RETURNING id",
      [name, emailOf(name), demoHash, kind === 'T' ? 'TEACHER' : 'STUDENT', 10 + ((i * 41) % 330)]);
    for (const ev of [open[(i + 1) % open.length], open[(i * 3 + 2) % open.length], open[(i * 5 + 4) % open.length]]) {
      await pool.query(`INSERT INTO registrations(user_id,event_id,status,created_at) VALUES($1,$2,$3, now() - ($4 * interval '1 day')) ON CONFLICT DO NOTHING`,
        [u.id, ev, (i + ev) % 9 === 0 ? 'CANCELLED' : 'CONFIRMED', (i * 13 + ev * 17) % 330]);
    }
  }
  console.log('Base de datos lista: tablas y datos de prueba creados.');
} catch (err) {
  console.error('No se pudo preparar la base de datos:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
