import axios from 'axios';
import type { InstanceSummary, InstanceStats, InstanceLogs } from '../types';

// 환경에 따라 API 베이스 URL 자동 설정
function getApiBaseURL(): string {
  // 개발 모드: 항상 프록시 사용 (환경변수 무시)
  if (import.meta.env.DEV) {
    return '/api';
  }
  
  // 프로덕션 모드: 환경변수 우선, 없으면 현재 호스트 기반
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  return `${window.location.origin}/api`;
}

const api = axios.create({
  baseURL: getApiBaseURL()
});

export async function fetchInstances(): Promise<InstanceSummary[]> {
  const { data } = await api.get<InstanceSummary[]>('/instances');
  return data;
}

export async function fetchInstanceStats(id: string): Promise<InstanceStats> {
  const { data } = await api.get<InstanceStats>(`/instances/${id}/stats`);
  return data;
}

export async function fetchInstanceLogs(id: string): Promise<InstanceLogs> {
  const { data } = await api.get<InstanceLogs>(`/instances/${id}/logs`);
  return data;
}

export async function startInstance(id: string): Promise<void> {
  await api.post(`/instances/${id}/start`);
}

export async function stopInstance(id: string): Promise<void> {
  await api.post(`/instances/${id}/stop`);
}

export async function removeInstance(id: string): Promise<void> {
  await api.delete(`/instances/${id}`);
}

