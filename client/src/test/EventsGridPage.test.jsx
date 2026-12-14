import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LineChart from '../components/charts/LineChart';
import EventsGridPage from '../pages/panel/EventsGridPage';
import { eventService } from '../services/eventService';
import { events } from './fixtures';

jest.mock('../services/eventService', () => ({ eventService: { list: jest.fn(), remove: jest.fn() } }));

const past = { ...events[0], id: 3, title: 'Hackathon pasado', status: 'FINISHED', start_at: '2020-01-01T10:00:00Z' };
const draft = { ...events[0], id: 4, title: 'Seminario borrador', status: 'DRAFT' };
const renderGrid = (admin = false) => render(<MemoryRouter><EventsGridPage admin={admin} /></MemoryRouter>);

describe('Catálogo del panel (integración)', () => {
  beforeEach(() => eventService.list.mockResolvedValue([...events, past, draft]));

  it('separa los eventos activos y pasados en pestañas, con sus contadores', async () => {
    renderGrid();
    expect(await screen.findByText('Tech Summit UniEvents')).toBeInTheDocument();
    expect(screen.queryByText('Hackathon pasado')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: /Pasados/ }));
    expect(screen.getByText('Hackathon pasado')).toBeInTheDocument();
  });

  it('el participante no ve borradores ni acciones de administración', async () => {
    renderGrid(false);
    await screen.findByText('Tech Summit UniEvents');
    expect(screen.queryByRole('tab', { name: /Borradores/ })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Eliminar/)).not.toBeInTheDocument();
  });

  it('el administrador ve borradores y puede editar o eliminar', async () => {
    renderGrid(true);
    await userEvent.click(await screen.findByRole('tab', { name: /Borradores/ }));
    const card = screen.getByText('Seminario borrador').closest('article');
    expect(within(card).getByLabelText('Editar Seminario borrador')).toHaveAttribute('href', '/admin/eventos/4/editar');
    expect(within(card).getByLabelText('Eliminar Seminario borrador')).toBeInTheDocument();
  });

  it('busca por texto', async () => {
    renderGrid();
    await screen.findByText('Tech Summit UniEvents');
    await userEvent.type(screen.getByLabelText('Buscar evento o lugar'), 'zzz');
    expect(await screen.findByText('No hay eventos para mostrar')).toBeInTheDocument();
  });
});

describe('LineChart (unitaria)', () => {
  it('dibuja un punto con su valor por cada dato', () => {
    render(<LineChart label="Inscripciones" data={[{ label: 'Ene', value: 4 }, { label: 'Feb', value: 9 }]} />);
    expect(screen.getByRole('img', { name: 'Inscripciones' })).toBeInTheDocument();
    expect(screen.getByText('Feb')).toBeInTheDocument();
    expect(screen.getAllByText('9').length).toBeGreaterThan(0);
  });
});
