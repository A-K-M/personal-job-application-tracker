import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getApplication, updateApplication } from '../api/client';
import { ApplicationForm } from '../components/ApplicationForm';
import type { Application, ApplicationInput } from '../lib/types';

export function ApplicationEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;
    getApplication(id)
      .then(setApp)
      .catch(() => setError('Could not load this application.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(values: ApplicationInput) {
    if (!id) return;
    setError(null);
    setServerErrors({});
    try {
      await updateApplication(id, values);
      navigate(`/applications/${id}`);
    } catch (err: unknown) {
      const fields = axios.isAxiosError(err)
        ? err.response?.data?.fields
        : undefined;
      if (fields) {
        setServerErrors(fields);
      } else {
        setError('Could not save changes. Please try again.');
      }
    }
  }

  if (loading) return <p className="text-gray-500">Loading…</p>;
  if (!app)
    return (
      <p className="rounded bg-red-50 px-4 py-3 text-sm text-red-700">
        {error ?? 'Application not found.'}
      </p>
    );

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Edit Application</h1>
      {error && (
        <p className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <ApplicationForm
        initialValues={app}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
        serverErrors={serverErrors}
        onCancel={() => navigate(`/applications/${id}`)}
      />
    </div>
  );
}
