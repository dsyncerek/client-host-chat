import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { ClientPage } from './pages/ClientPage';
import { HostPage } from './pages/HostPage';

export const App = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="client" element={<ClientPage />} />
      <Route path="host" element={<HostPage />} />
      <Route path="*" element={<Navigate to="/client" replace />} />
    </Route>
  </Routes>
);
