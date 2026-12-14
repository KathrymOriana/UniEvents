import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EventCard from '../components/common/EventCard';
import { events } from './fixtures';

const renderCard = (event, path = '/eventos') => render(<MemoryRouter initialEntries={[path]}><EventCard event={event} /></MemoryRouter>);

describe('EventCard (unitaria)', () => {
  it('muestra título, categoría, lugar y vacantes', () => {
    renderCard(events[0]);
    expect(screen.getByRole('heading', { name: 'Tech Summit UniEvents' })).toBeInTheDocument();
    expect(screen.getByText('Tecnológicos')).toBeInTheDocument();
    expect(screen.getByText('Auditorio Principal')).toBeInTheDocument();
    expect(screen.getByText('60 vacantes')).toBeInTheDocument();
  });

  it('indica ocupación y marca el evento como agotado cuando no hay vacantes', () => {
    renderCard(events[1]);
    expect(screen.getByText('Agotado')).toBeInTheDocument();
    expect(screen.getByText('Sin vacantes')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('enlaza al detalle público o al detalle dentro del panel según la ruta', () => {
    const { unmount } = renderCard(events[0], '/eventos');
    expect(screen.getByRole('link', { name: 'Ver detalles' })).toHaveAttribute('href', '/eventos/1');
    unmount();
    renderCard(events[0], '/app/eventos');
    expect(screen.getByRole('link', { name: 'Ver detalles' })).toHaveAttribute('href', '/app/eventos/1');
  });
});
