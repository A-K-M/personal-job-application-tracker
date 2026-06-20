import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { ApplicationDetailPage } from './pages/ApplicationDetailPage';
import { ApplicationEditPage } from './pages/ApplicationEditPage';
import { ApplicationNewPage } from './pages/ApplicationNewPage';
import { ApplicationsListPage } from './pages/ApplicationsListPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'text-gray-900 font-medium' : 'text-gray-600 hover:text-gray-900';

export function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
          <Link to="/dashboard" className="text-lg font-bold">
            Job Tracker
          </Link>
          <nav className="flex gap-4 text-sm">
            <NavLink to="/dashboard" className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/applications" end className={navClass}>
              Applications
            </NavLink>
            <NavLink to="/profile" className={navClass}>
              AI Profile
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/applications" element={<ApplicationsListPage />} />
          <Route path="/applications/new" element={<ApplicationNewPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/applications/:id" element={<ApplicationDetailPage />} />
          <Route
            path="/applications/:id/edit"
            element={<ApplicationEditPage />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="mx-auto max-w-5xl px-6 py-8 text-center text-xs text-gray-400">
        Personal Job Application Tracker
      </footer>
    </div>
  );
}
