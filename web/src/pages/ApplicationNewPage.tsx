import axios from 'axios';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createApplication } from '../api/client';
import { ApplicationForm } from '../components/ApplicationForm';
import type { ApplicationInput } from '../lib/types';

export function ApplicationNewPage() {
  const navigate = useNavigate();
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(values: ApplicationInput) {
    setError(null);
    setServerErrors({});
    try {
      const created = await createApplication(values);
      navigate(`/applications/${created.id}`);
    } catch (err: unknown) {
      const fields = axios.isAxiosError(err)
        ? err.response?.data?.fields
        : undefined;
      if (fields) {
        setServerErrors(fields);
      } else {
        setError('Could not save the application. Please try again.');
      }
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Add Application</h1>
      {error && (
        <p className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <ApplicationForm
        onSubmit={handleSubmit}
        submitLabel="Save"
        serverErrors={serverErrors}
        onCancel={() => navigate('/applications')}
      />
    </div>
  );
}
