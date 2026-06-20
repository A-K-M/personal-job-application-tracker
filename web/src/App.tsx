import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { ApplicationDetailPage } from './pages/ApplicationDetailPage';
import { ApplicationEditPage } from './pages/ApplicationEditPage';
import { ApplicationNewPage } from './pages/ApplicationNewPage';
import { ApplicationsListPage } from './pages/ApplicationsListPage';

export function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
          <Link to="/applications" className="text-lg font-bold">
            Job Tracker
          </Link>
          <nav className="flex gap-4 text-sm text-gray-600">
            <Link to="/applications" className="hover:text-gray-900">
              Applications
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/applications" replace />} />
          <Route path="/applications" element={<ApplicationsListPage />} />
          <Route path="/applications/new" element={<ApplicationNewPage />} />
          <Route path="/applications/:id" element={<ApplicationDetailPage />} />
          <Route
            path="/applications/:id/edit"
            element={<ApplicationEditPage />}
          />
        </Routes>
      </main>
    </div>
  );
}
