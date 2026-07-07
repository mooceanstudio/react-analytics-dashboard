import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout.jsx';
import Overview from './pages/Overview.jsx';
import Users from './pages/Users.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';

/**
 * App
 * ---
 * Route table. Everything renders inside the persistent <AppLayout> shell.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Overview />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
