import axios from 'axios';
import type {
  Application,
  ApplicationInput,
  ActionCenter,
  Activity,
  Dashboard,
  ListParams,
  Profile,
  ProfileInput,
  SyncProposal,
  SyncResult,
  SyncStatus,
} from '../lib/types';

const api = axios.create({ baseURL: '/api' });

export async function listApplications(
  params: ListParams = {},
  signal?: AbortSignal,
): Promise<Application[]> {
  const { data } = await api.get<Application[]>('/applications', { params, signal });
  return data;
}

export async function getDashboard(): Promise<Dashboard> {
  const { data } = await api.get<Dashboard>('/dashboard');
  return data;
}

export async function getActionCenter(): Promise<ActionCenter> {
  const { data } = await api.get<ActionCenter>('/action-center');
  return data;
}

export async function getApplicationActivity(id: string): Promise<Activity[]> {
  const { data } = await api.get<Activity[]>(`/applications/${id}/activity`);
  return data;
}

export async function getApplication(id: string): Promise<Application> {
  const { data } = await api.get<Application>(`/applications/${id}`);
  return data;
}

export async function createApplication(
  input: ApplicationInput,
): Promise<Application> {
  const { data } = await api.post<Application>('/applications', input);
  return data;
}

export async function updateApplication(
  id: string,
  input: ApplicationInput,
): Promise<Application> {
  const { data } = await api.put<Application>(`/applications/${id}`, input);
  return data;
}

export async function deleteApplication(id: string): Promise<void> {
  await api.delete(`/applications/${id}`);
}

export async function analyzeApplication(id: string): Promise<Application> {
  const { data } = await api.post<Application>(`/applications/${id}/analyze`);
  return data;
}

export async function getProfile(signal?: AbortSignal): Promise<Profile> {
  const { data } = await api.get<Profile>('/profile', { signal });
  return data;
}

export async function updateProfile(input: ProfileInput): Promise<Profile> {
  const { data } = await api.put<Profile>('/profile', input);
  return data;
}

export async function getEmailSyncStatus(signal?: AbortSignal): Promise<SyncStatus> {
  const { data } = await api.get<SyncStatus>('/email-sync/status', { signal });
  return data;
}

export async function runEmailSync(): Promise<SyncResult> {
  const { data } = await api.post<SyncResult>('/email-sync/run');
  return data;
}

export async function listSyncProposals(signal?: AbortSignal): Promise<SyncProposal[]> {
  const { data } = await api.get<SyncProposal[]>('/email-sync/proposals', { signal });
  return data;
}

export async function approveProposal(id: string): Promise<Application> {
  const { data } = await api.post<Application>(
    `/email-sync/proposals/${id}/approve`,
  );
  return data;
}

export async function rejectProposal(id: string): Promise<void> {
  await api.post(`/email-sync/proposals/${id}/reject`);
}
