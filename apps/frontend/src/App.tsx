import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/auth';
import LoginPage from './pages/LoginPage.tsx';
import RegisterPage from './pages/RegisterPage.tsx';
import DashboardPage from './pages/DashboardPage.tsx';
import WorkspacePage from './pages/WorkspacePage.tsx';
import ProjectPage from './pages/ProjectPage.tsx';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<RequireAuth><DashboardPage /></RequireAuth>} />
      <Route path="/workspaces/:workspaceId" element={<RequireAuth><WorkspacePage /></RequireAuth>} />
      <Route path="/workspaces/:workspaceId/projects/:projectId" element={<RequireAuth><ProjectPage /></RequireAuth>} />
    </Routes>
  );
}
