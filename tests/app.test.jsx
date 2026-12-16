// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import Planner from '../src/Planner.jsx';
import { createLocalRepository } from '../src/services/repository.js';

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
}

const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
const type = (value) => {
  fireEvent.change(screen.getByLabelText('Tu respuesta'), { target: { value } });
  click('Enviar');
};

afterEach(cleanup);

describe('flujo principal', () => {
  it('CP-15 responde el chat, genera, guarda y muestra el plan', async () => {
    const repository = createLocalRepository(memoryStorage());
    render(<Planner repository={repository} />);
    await screen.findByLabelText('Tu respuesta');

    type('Ana');
    type('12');
    expect(screen.getByRole('alert').textContent).toMatch(/entre 18 y 80/);
    type('25');
    click('Mujer');
    type('68');
    type('162');
    click(/Moderado/);
    click('Perder peso');
    click('No');
    click('No');
    click('Lácteos');
    click('Continuar');
    type('1500');

    await screen.findByText('IMC');
    click('Menú semanal');
    expect(screen.getByText('Domingo')).toBeTruthy();
    click('Costos');
    expect(screen.getByText('Lista de compras')).toBeTruthy();
    expect(await repository.listPlans()).toHaveLength(1);
  });

  it('CP-16 guarda, lista y borra planes', async () => {
    const repository = createLocalRepository(memoryStorage());
    const saved = await repository.savePlan({ days: [] });
    await repository.savePlan({ days: [] });
    await repository.deletePlan(saved.id);
    expect(await repository.listPlans()).toHaveLength(1);
    await repository.deleteAll();
    expect(await repository.listPlans()).toHaveLength(0);
  });
});
