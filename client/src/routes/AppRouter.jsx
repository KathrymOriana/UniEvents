import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from './ProtectedRoute';
import HomePage from '../pages/public/HomePage';
import EventsPage from '../pages/public/EventsPage';
import EventDetailPage from '../pages/public/EventDetailPage';
import LoginPage from '../pages/public/LoginPage';
import NotFoundPage from '../pages/public/NotFoundPage';
import ParticipantDashboard from '../pages/participant/ParticipantDashboard';
import MyRegistrationsPage from '../pages/participant/MyRegistrationsPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import EventsGridPage from '../pages/panel/EventsGridPage';
import EventDetailPanel from '../pages/panel/EventDetailPanel';
import EventFormPage from '../pages/admin/EventFormPage';
import EventRegistrationsPage from '../pages/admin/EventRegistrationsPage';
import ParticipantsPage from '../pages/admin/ParticipantsPage';

export default function AppRouter() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="eventos" element={<EventsPage />} />
        <Route path="eventos/:id" element={<EventDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<ProtectedRoute roles={['STUDENT', 'TEACHER']} />}>
        <Route path="app" element={<AppLayout />}>
          <Route index element={<ParticipantDashboard />} />
          <Route path="eventos" element={<EventsGridPage />} />
          <Route path="eventos/:id" element={<EventDetailPanel />} />
          <Route path="inscripciones" element={<MyRegistrationsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="admin" element={<AppLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="eventos" element={<EventsGridPage admin />} />
          <Route path="eventos/nuevo" element={<EventFormPage />} />
          <Route path="eventos/:id/editar" element={<EventFormPage />} />
          <Route path="eventos/:id/inscritos" element={<EventRegistrationsPage />} />
          <Route path="participantes" element={<ParticipantsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
