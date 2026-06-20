import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { ApplicationDetailPage } from './pages/ApplicationDetailPage';
import { ActionCenterPage } from './pages/ActionCenterPage';
import { ApplicationEditPage } from './pages/ApplicationEditPage';
import { ApplicationNewPage } from './pages/ApplicationNewPage';
import { ApplicationsListPage } from './pages/ApplicationsListPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { SyncPage } from './pages/SyncPage';

const navClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'text-fg-1 font-medium' : 'text-fg-3 hover:text-fg-1 transition-colors';

export function App() {
  return (
    <div className="min-h-screen">
      <header className="glass sticky top-0 z-10 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
          <Link to="/dashboard" className="brand text-lg font-bold">
            Job Tracker
          </Link>
          <nav className="flex gap-5 text-sm">
            <NavLink to="/dashboard" className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/applications" end className={navClass}>
              Applications
            </NavLink>
            <NavLink to="/actions" className={navClass}>Actions</NavLink>
            <NavLink to="/profile" className={navClass}>
              AI Profile
            </NavLink>
            <NavLink to="/sync" className={navClass}>
              Email Sync
            </NavLink>
          </nav>
          <Link to="/applications/new" className="btn-primary ml-auto">
            + Add Application
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/applications" element={<ApplicationsListPage />} />
          <Route path="/actions" element={<ActionCenterPage />} />
          <Route path="/applications/new" element={<ApplicationNewPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/sync" element={<SyncPage />} />
          <Route path="/applications/:id" element={<ApplicationDetailPage />} />
          <Route
            path="/applications/:id/edit"
            element={<ApplicationEditPage />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="mx-auto max-w-5xl px-6 py-8 text-center text-xs text-fg-4">
        Personal Job Application Tracker
      </footer>
    </div>
  );
}
