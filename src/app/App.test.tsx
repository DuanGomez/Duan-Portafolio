import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renderiza el saludo y el escritorio aunque no haya WebGL', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Hola, soy Duan.' })).toBeInTheDocument();
    expect(screen.getByLabelText('Escritorio DuanOS', { selector: 'section' })).toBeInTheDocument();
  });
});
