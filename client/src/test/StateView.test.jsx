import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StatusBadge from '../components/common/StatusBadge';
import StateView from '../components/common/StateView';
import { EVENT_STATUS } from '../constants/categories';
import { initials } from '../utils/format';

describe('StateView (unitaria)', () => {
  it('muestra cargando', () => {
    render(<StateView loading>contenido</StateView>);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
    expect(screen.queryByText('contenido')).not.toBeInTheDocument();
  });

  it('muestra el error y permite reintentar', async () => {
    const onRetry = jest.fn();
    render(<StateView error={new Error('Sin conexión')} onRetry={onRetry}>contenido</StateView>);
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión');
    await userEvent.click(screen.getByRole('button', { name: 'Volver a intentar' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('muestra el estado vacío y, si hay datos, el contenido', () => {
    const { rerender } = render(<StateView isEmpty emptyTitle="Sin eventos" emptyText="Vuelve pronto">contenido</StateView>);
    expect(screen.getByText('Sin eventos')).toBeInTheDocument();
    rerender(<StateView>contenido</StateView>);
    expect(screen.getByText('contenido')).toBeInTheDocument();
  });
});

describe('StatusBadge y utilidades (unitarias)', () => {
  it('presenta el estado del evento', () => {
    render(<StatusBadge config={EVENT_STATUS.PUBLISHED} />);
    expect(screen.getByText('Publicado')).toHaveClass('badge-soft--success');
  });
  it('genera iniciales', () => expect(initials('Ana Torres Díaz')).toBe('AT'));
});
