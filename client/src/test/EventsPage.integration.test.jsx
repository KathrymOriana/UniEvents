import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import EventsPage from '../pages/public/EventsPage';
import { eventService } from '../services/eventService';
import { events } from './fixtures';

jest.mock('../services/eventService', () => ({ eventService: { list: jest.fn() } }));

const renderPage = () => render(<MemoryRouter initialEntries={['/eventos']}><EventsPage /></MemoryRouter>);

describe('Catálogo de eventos (integración con el servicio)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('carga y muestra los eventos devueltos por la API', async () => {
    eventService.list.mockResolvedValue(events);
    renderPage();
    expect(await screen.findByText('Tech Summit UniEvents')).toBeInTheDocument();
    expect(screen.getByText('Taller de IA')).toBeInTheDocument();
  });

  it('filtra por categoría llamando de nuevo a la API', async () => {
    eventService.list.mockResolvedValue(events);
    renderPage();
    await screen.findByText('Tech Summit UniEvents');
    eventService.list.mockResolvedValue([events[0]]);
    await userEvent.click(screen.getByRole('button', { name: /Tecnológicos/ }));
    await waitFor(() => expect(eventService.list).toHaveBeenLastCalledWith({ search: '', category: 'tecnologico' }));
    await waitFor(() => expect(screen.queryByText('Taller de IA')).not.toBeInTheDocument());
  });

  it('muestra el estado vacío cuando no hay resultados', async () => {
    eventService.list.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText('No encontramos eventos')).toBeInTheDocument();
  });

  it('muestra el error de la API y permite reintentar', async () => {
    eventService.list.mockRejectedValueOnce(new Error('No se pudo conectar con el servidor'));
    renderPage();
    expect(await screen.findByText('No se pudo conectar con el servidor')).toBeInTheDocument();
    eventService.list.mockResolvedValue(events);
    await userEvent.click(screen.getByRole('button', { name: 'Volver a intentar' }));
    expect(await screen.findByText('Tech Summit UniEvents')).toBeInTheDocument();
  });
});
