import { render, screen } from '@testing-library/react';
import AreaChart from '../components/charts/AreaChart';
import RingChart from '../components/charts/RingChart';
import KpiCard from '../components/panel/KpiCard';
import { fullMonthDelta } from '../utils/format';

describe('Gráficos y tarjetas del dashboard (unitarias)', () => {
  it('AreaChart expone una descripción accesible y las etiquetas de los meses', () => {
    render(<AreaChart label="Inscripciones por mes" data={[{ label: 'oct', value: 4 }, { label: 'nov', value: 9 }]} />);
    expect(screen.getByRole('img', { name: 'Inscripciones por mes' })).toBeInTheDocument();
    expect(screen.getByText('nov')).toBeInTheDocument();
  });

  it('RingChart dibuja pista y arco por cada anillo', () => {
    const { container } = render(<RingChart label="Indicadores" rings={[{ value: 80, color: '#e91e8c' }, { value: 40, color: '#7c3aed' }]} />);
    expect(container.querySelectorAll('circle')).toHaveLength(4);
  });

  it('KpiCard muestra la variación en verde si sube y en rojo si baja', () => {
    const { rerender } = render(<KpiCard icon="bi-x" tone="pink" value={10} label="Eventos" series={[1, 2, 3]} delta={12.5} caption="c" />);
    expect(screen.getByText(/12.5%/)).toHaveClass('is-good');
    rerender(<KpiCard icon="bi-x" tone="pink" value={10} label="Eventos" series={[1, 2, 3]} delta={-3.1} caption="c" />);
    expect(screen.getByText(/3.1%/)).toHaveClass('is-bad');
  });

  it('KpiCard invierte el color cuando subir es negativo (cancelaciones)', () => {
    render(<KpiCard icon="bi-x" tone="green" value={5} label="Cancelaciones" series={[1, 2]} delta={20} invert caption="c" />);
    expect(screen.getByText(/20.0%/)).toHaveClass('is-bad');
  });

  it('fullMonthDelta compara los dos últimos meses completos', () => {
    expect(fullMonthDelta([0, 10, 15, 3])).toBeCloseTo(50);
    expect(fullMonthDelta([0, 0, 5, 3])).toBeNull();
  });
});
