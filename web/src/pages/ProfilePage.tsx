import axios from 'axios';
import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../api/client';
import type { ProfileInput } from '../lib/types';

type ProfileField = keyof ProfileInput;

const EMPTY_VALUES: Record<ProfileField, string> = {
  resumeText: '',
  skills: '',
  targetRoles: '',
  targetSalary: '',
  dealBreakers: '',
};

const inputClass =
  'w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none';
const labelClass = 'mb-1 block text-sm font-medium text-gray-700';

export function ProfilePage() {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const controller = new AbortController();
    getProfile(controller.signal)
      .then((profile) =>
        setValues({
          resumeText: profile.resumeText ?? '',
          skills: profile.skills ?? '',
          targetRoles: profile.targetRoles ?? '',
          targetSalary: profile.targetSalary ?? '',
          dealBreakers: profile.dealBreakers ?? '',
        }),
      )
      .catch(() => {
        if (!controller.signal.aborted) setError('Could not load your profile.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  function set(field: ProfileField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setFieldErrors((previous) => ({ ...previous, [field]: '' }));
    setSuccess(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    setFieldErrors({});
    const payload = Object.fromEntries(
      Object.entries(values).map(([field, value]) => [field, value.trim() || null]),
    ) as ProfileInput;

    try {
      const saved = await updateProfile(payload);
      setValues({
        resumeText: saved.resumeText ?? '',
        skills: saved.skills ?? '',
        targetRoles: saved.targetRoles ?? '',
        targetSalary: saved.targetSalary ?? '',
        dealBreakers: saved.dealBreakers ?? '',
      });
      setSuccess('Profile saved. It is ready for future AI analysis.');
    } catch (err) {
      const fields = axios.isAxiosError(err) ? err.response?.data?.fields : undefined;
      if (fields) setFieldErrors(fields);
      else setError('Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-gray-500">Loading…</p>;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">AI Profile</h1>
        <p className="mt-1 text-sm text-gray-600">
          Add the career context that future job-fit analysis and tailored documents
          will use.
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p className="mb-4 rounded bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="resumeText" className={labelClass}>
            Resume / CV text
          </label>
          <textarea
            id="resumeText"
            rows={12}
            value={values.resumeText}
            onChange={(event) => set('resumeText', event.target.value)}
            className={inputClass}
            placeholder="Paste your resume text here…"
          />
          <p className="mt-1 text-xs text-gray-500">
            Plain text works best. Maximum 50,000 characters.
          </p>
          {fieldErrors.resumeText && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.resumeText}</p>
          )}
        </div>

        <div>
          <label htmlFor="skills" className={labelClass}>
            Skills
          </label>
          <textarea
            id="skills"
            rows={4}
            value={values.skills}
            onChange={(event) => set('skills', event.target.value)}
            className={inputClass}
            placeholder="TypeScript, React, Node.js, PostgreSQL…"
          />
          {fieldErrors.skills && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.skills}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="targetRoles" className={labelClass}>
              Target roles
            </label>
            <textarea
              id="targetRoles"
              rows={4}
              value={values.targetRoles}
              onChange={(event) => set('targetRoles', event.target.value)}
              className={inputClass}
              placeholder="Senior Backend Engineer, Full-stack Engineer…"
            />
            {fieldErrors.targetRoles && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.targetRoles}</p>
            )}
          </div>

          <div>
            <label htmlFor="targetSalary" className={labelClass}>
              Target salary
            </label>
            <input
              id="targetSalary"
              value={values.targetSalary}
              onChange={(event) => set('targetSalary', event.target.value)}
              className={inputClass}
              placeholder="SGD 120,000+ annually"
            />
            {fieldErrors.targetSalary && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors.targetSalary}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="dealBreakers" className={labelClass}>
            Deal-breakers
          </label>
          <textarea
            id="dealBreakers"
            rows={4}
            value={values.dealBreakers}
            onChange={(event) => set('dealBreakers', event.target.value)}
            className={inputClass}
            placeholder="Permanent onsite requirement, unsupported visa status…"
          />
          {fieldErrors.dealBreakers && (
            <p className="mt-1 text-sm text-red-600">{fieldErrors.dealBreakers}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </div>
  );
}
