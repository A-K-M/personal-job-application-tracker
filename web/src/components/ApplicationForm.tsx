import { useState } from 'react';
import {
  EMPLOYMENT_TYPES,
  STATUSES,
  WORK_TYPES,
  humanize,
} from '../lib/enums';
import type { Application, ApplicationInput } from '../lib/types';

interface Props {
  initialValues?: Partial<Application>;
  onSubmit: (values: ApplicationInput) => void | Promise<void>;
  submitLabel: string;
  serverErrors?: Record<string, string>;
  onCancel?: () => void;
}

const TEXT_FIELDS = [
  'jobUrl',
  'location',
  'currency',
  'contactName',
  'contactEmail',
  'contactPhone',
  'contactLinkedIn',
] as const;

const inputClass =
  'w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none';
const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

function toDateInput(value?: string | null): string {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
}

export function ApplicationForm({
  initialValues,
  onSubmit,
  submitLabel,
  serverErrors,
  onCancel,
}: Props) {
  const iv = initialValues ?? {};
  const [values, setValues] = useState<Record<string, string>>({
    companyName: iv.companyName ?? '',
    jobTitle: iv.jobTitle ?? '',
    status: iv.status ?? 'SAVED',
    workType: iv.workType ?? '',
    employmentType: iv.employmentType ?? '',
    salaryMin: iv.salaryMin != null ? String(iv.salaryMin) : '',
    salaryMax: iv.salaryMax != null ? String(iv.salaryMax) : '',
    appliedDate: toDateInput(iv.appliedDate),
    followUpDate: toDateInput(iv.followUpDate),
    notes: iv.notes ?? '',
    jobUrl: iv.jobUrl ?? '',
    location: iv.location ?? '',
    currency: iv.currency ?? '',
    contactName: iv.contactName ?? '',
    contactEmail: iv.contactEmail ?? '',
    contactPhone: iv.contactPhone ?? '',
    contactLinkedIn: iv.contactLinkedIn ?? '',
    jobDescription: iv.jobDescription ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: string, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  function validate(): Record<string, string> {
    const next: Record<string, string> = {};
    if (!values.companyName.trim()) next.companyName = 'Company name is required';
    if (!values.jobTitle.trim()) next.jobTitle = 'Job title is required';
    if (!values.status) next.status = 'Status is required';
    if (
      values.salaryMin &&
      values.salaryMax &&
      Number(values.salaryMin) > Number(values.salaryMax)
    ) {
      next.salaryMax = 'Salary maximum must be greater than minimum';
    }
    return next;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const payload: ApplicationInput = {
      companyName: values.companyName.trim(),
      jobTitle: values.jobTitle.trim(),
      status: values.status,
    };
    for (const f of TEXT_FIELDS) {
      if (values[f].trim()) payload[f] = values[f].trim();
    }
    if (values.workType) payload.workType = values.workType;
    if (values.employmentType) payload.employmentType = values.employmentType;
    if (values.salaryMin) payload.salaryMin = Number(values.salaryMin);
    if (values.salaryMax) payload.salaryMax = Number(values.salaryMax);
    if (values.appliedDate) payload.appliedDate = values.appliedDate;
    if (values.followUpDate) payload.followUpDate = values.followUpDate;
    if (values.notes.trim()) payload.notes = values.notes.trim();
    payload.jobDescription = values.jobDescription.trim() || null;

    onSubmit(payload);
  }

  const fieldError = (f: string) => errors[f] ?? serverErrors?.[f];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="companyName" className={labelClass}>
            Company name *
          </label>
          <input
            id="companyName"
            className={inputClass}
            value={values.companyName}
            onChange={(e) => set('companyName', e.target.value)}
          />
          {fieldError('companyName') && (
            <p className="mt-1 text-sm text-red-600">{fieldError('companyName')}</p>
          )}
        </div>

        <div>
          <label htmlFor="jobTitle" className={labelClass}>
            Job title *
          </label>
          <input
            id="jobTitle"
            className={inputClass}
            value={values.jobTitle}
            onChange={(e) => set('jobTitle', e.target.value)}
          />
          {fieldError('jobTitle') && (
            <p className="mt-1 text-sm text-red-600">{fieldError('jobTitle')}</p>
          )}
        </div>

        <div>
          <label htmlFor="status" className={labelClass}>
            Status *
          </label>
          <select
            id="status"
            className={inputClass}
            value={values.status}
            onChange={(e) => set('status', e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {humanize(s)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="location" className={labelClass}>
            Location
          </label>
          <input
            id="location"
            className={inputClass}
            value={values.location}
            onChange={(e) => set('location', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="workType" className={labelClass}>
            Work type
          </label>
          <select
            id="workType"
            className={inputClass}
            value={values.workType}
            onChange={(e) => set('workType', e.target.value)}
          >
            <option value="">—</option>
            {WORK_TYPES.map((w) => (
              <option key={w} value={w}>
                {humanize(w)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="employmentType" className={labelClass}>
            Employment type
          </label>
          <select
            id="employmentType"
            className={inputClass}
            value={values.employmentType}
            onChange={(e) => set('employmentType', e.target.value)}
          >
            <option value="">—</option>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {humanize(t)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="salaryMin" className={labelClass}>
            Salary minimum
          </label>
          <input
            id="salaryMin"
            type="number"
            className={inputClass}
            value={values.salaryMin}
            onChange={(e) => set('salaryMin', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="salaryMax" className={labelClass}>
            Salary maximum
          </label>
          <input
            id="salaryMax"
            type="number"
            className={inputClass}
            value={values.salaryMax}
            onChange={(e) => set('salaryMax', e.target.value)}
          />
          {fieldError('salaryMax') && (
            <p className="mt-1 text-sm text-red-600">{fieldError('salaryMax')}</p>
          )}
        </div>

        <div>
          <label htmlFor="currency" className={labelClass}>
            Currency
          </label>
          <input
            id="currency"
            className={inputClass}
            value={values.currency}
            onChange={(e) => set('currency', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="jobUrl" className={labelClass}>
            Job URL
          </label>
          <input
            id="jobUrl"
            className={inputClass}
            value={values.jobUrl}
            onChange={(e) => set('jobUrl', e.target.value)}
          />
          {fieldError('jobUrl') && (
            <p className="mt-1 text-sm text-red-600">{fieldError('jobUrl')}</p>
          )}
        </div>

        <div>
          <label htmlFor="appliedDate" className={labelClass}>
            Applied date
          </label>
          <input
            id="appliedDate"
            type="date"
            className={inputClass}
            value={values.appliedDate}
            onChange={(e) => set('appliedDate', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="followUpDate" className={labelClass}>
            Follow-up date
          </label>
          <input
            id="followUpDate"
            type="date"
            className={inputClass}
            value={values.followUpDate}
            onChange={(e) => set('followUpDate', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="contactName" className={labelClass}>
            Contact name
          </label>
          <input
            id="contactName"
            className={inputClass}
            value={values.contactName}
            onChange={(e) => set('contactName', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="contactEmail" className={labelClass}>
            Contact email
          </label>
          <input
            id="contactEmail"
            className={inputClass}
            value={values.contactEmail}
            onChange={(e) => set('contactEmail', e.target.value)}
          />
          {fieldError('contactEmail') && (
            <p className="mt-1 text-sm text-red-600">{fieldError('contactEmail')}</p>
          )}
        </div>

        <div>
          <label htmlFor="contactPhone" className={labelClass}>
            Contact phone
          </label>
          <input
            id="contactPhone"
            className={inputClass}
            value={values.contactPhone}
            onChange={(e) => set('contactPhone', e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="contactLinkedIn" className={labelClass}>
            Contact LinkedIn
          </label>
          <input
            id="contactLinkedIn"
            className={inputClass}
            value={values.contactLinkedIn}
            onChange={(e) => set('contactLinkedIn', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="jobDescription" className={labelClass}>
          Job description
        </label>
        <textarea
          id="jobDescription"
          rows={10}
          className={inputClass}
          value={values.jobDescription}
          onChange={(e) => set('jobDescription', e.target.value)}
          placeholder="Paste the complete job description for AI fit analysis…"
        />
        <p className="mt-1 text-xs text-gray-500">
          This is compared with your AI Profile when you run an analysis.
        </p>
        {fieldError('jobDescription') && (
          <p className="mt-1 text-sm text-red-600">
            {fieldError('jobDescription')}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notes
        </label>
        <textarea
          id="notes"
          rows={4}
          className={inputClass}
          value={values.notes}
          onChange={(e) => set('notes', e.target.value)}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
