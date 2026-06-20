import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="card border-dashed p-10 text-center">
      <p className="text-lg font-medium text-fg-1">Page not found</p>
      <Link to="/dashboard" className="text-neon-blue hover:underline">
        Go to dashboard
      </Link>
    </div>
  );
}
