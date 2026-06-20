import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="rounded border border-dashed border-gray-300 p-10 text-center">
      <p className="text-lg font-medium text-gray-900">Page not found</p>
      <Link to="/dashboard" className="text-blue-600 hover:underline">
        Go to dashboard
      </Link>
    </div>
  );
}
