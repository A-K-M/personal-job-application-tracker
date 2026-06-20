import axios from 'axios';
import type {
  Application,
  ApplicationInput,
  Dashboard,
  ListParams,
} from '../lib/types';

const api = axios.create({ baseURL: '/api' });

export async function listApplications(
  params: ListParams = {},
): Promise<Application[]> {
  const { data } = await api.get<Application[]>('/applications', { params });
  return data;
}

export async function getDashboard(): Promise<Dashboard> {
  const { data } = await api.get<Dashboard>('/dashboard');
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
