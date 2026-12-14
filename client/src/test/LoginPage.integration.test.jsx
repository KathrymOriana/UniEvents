import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/public/LoginPage';
import ProtectedRoute from '../routes/ProtectedRoute';
import { authService } from '../services/authService';

jest.mock('../services/authService', () => ({ authService: { me: jest.fn(), login: jest.fn(), logout: jest.fn() } }));

const renderApp = (path = '/login') => render(
  <MemoryRouter initialEntries={[path]}>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute roles={['ADMIN']} />}><Route path="/admin" element={<h1>Panel admin</h1>} /></Route>
        <Route path="/app" element={<h1>Panel participante</h1>} />
      </Routes>
    </AuthProvider>
  </MemoryRouter>,
);

describe('Autenticación (integración)', () => {
  beforeEach(() => { jest.clearAllMocks(); authService.me.mockRejectedValue(new Error('401')); });

  it('valida los campos obligatorios', async () => {
    renderApp();
    await userEvent.click(await screen.findByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByText('Ingresa tu correo')).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('muestra el error del servidor con credenciales incorrectas', async () => {
    authService.login.mockRejectedValue(new Error('Correo o contraseña incorrectos'));
    renderApp();
    await userEvent.type(await screen.findByLabelText('Correo institucional'), 'x@unievents.edu.pe');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mala');
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
  });

  it('redirige al panel del participante tras un inicio de sesión correcto', async () => {
    authService.login.mockResolvedValue({ id: 2, name: 'Ana Torres', role: 'STUDENT' });
    renderApp();
    await userEvent.type(await screen.findByLabelText('Correo institucional'), 'ana@unievents.edu.pe');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Student123!');
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(await screen.findByRole('heading', { name: 'Panel participante' })).toBeInTheDocument();
    expect(authService.login).toHaveBeenCalledWith({ email: 'ana@unievents.edu.pe', password: 'Student123!' });
  });

  it('una ruta de administrador sin sesión redirige al login', async () => {
    renderApp('/admin');
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeInTheDocument());
  });
});
