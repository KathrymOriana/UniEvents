import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import EventDetailPage from '../pages/public/EventDetailPage';
import { authService } from '../services/authService';
import { eventService } from '../services/eventService';
import { buildIcs } from '../utils/calendar';
import { events } from './fixtures';

jest.mock('../services/authService', () => ({ authService: { me: jest.fn(), login: jest.fn(), logout: jest.fn() } }));
jest.mock('../services/eventService', () => ({ eventService: { get: jest.fn(), list: jest.fn() } }));
jest.mock('../services/registrationService', () => ({ registrationService: { create: jest.fn() } }));

const detailed = {
  ...events[0], organizer: 'Facultad de Ingeniería', audience: 'Estudiantes de Ingeniería', duration_minutes: 480,
  agenda: [{ offset: 0, title: 'Acreditación y bienvenida' }, { offset: 60, title: 'Ponencia central' }],
  speakers: [{ name: 'Mg. Rodrigo Valdivia Ponce', role: 'Arquitecto de software' }],
};

const renderDetail = () => render(
  <MemoryRouter initialEntries={['/eventos/1']}>
    <AuthProvider>
      <Routes>
        <Route path="/eventos/:id" element={<EventDetailPage />} />
        <Route path="/login" element={<h1>Pantalla de login</h1>} />
      </Routes>
    </AuthProvider>
  </MemoryRouter>,
);

describe('Detalle público del evento (integración)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    authService.me.mockRejectedValue(new Error('401'));
    eventService.get.mockResolvedValue(detailed);
    eventService.list.mockResolvedValue([detailed, events[1]]);
  });

  it('muestra el programa, los ponentes y los datos del evento', async () => {
    renderDetail();
    expect(await screen.findByRole('heading', { level: 1, name: detailed.title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Programa' })).toBeInTheDocument();
    expect(screen.getByText('Acreditación y bienvenida')).toBeInTheDocument();
    expect(screen.getByText('Mg. Rodrigo Valdivia Ponce')).toBeInTheDocument();
    expect(screen.getByText('Facultad de Ingeniería')).toBeInTheDocument();
    expect(screen.getByText('8 h')).toBeInTheDocument();
  });

  it('sugiere otros eventos de la misma categoría sin repetir el actual', async () => {
    renderDetail();
    expect(await screen.findByRole('heading', { name: /Más eventos de/ })).toBeInTheDocument();
    expect(await screen.findByText('Taller de IA')).toBeInTheDocument();
  });

  it('un visitante que pulsa Inscribirme es enviado al login', async () => {
    renderDetail();
    await userEvent.click(await screen.findByRole('button', { name: 'Inscribirme' }));
    expect(await screen.findByRole('heading', { name: 'Pantalla de login' })).toBeInTheDocument();
  });
});

describe('Calendario (unitaria)', () => {
  it('genera un archivo .ics válido con título, lugar y duración', () => {
    const ics = buildIcs({ id: 7, title: 'Taller, de IA', location: 'Aula 3', description: 'Práctica', start_at: '2027-03-10T15:00:00Z', duration_minutes: 90 });
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('SUMMARY:Taller\\, de IA');
    expect(ics).toContain('DTSTART:20270310T150000Z');
    expect(ics).toContain('DTEND:20270310T163000Z');
  });
});
