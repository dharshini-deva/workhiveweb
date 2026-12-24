import type {
  ApiBasicResponse,
  DirectorProject,
  DirectorRequest,
  DirectorTeam,
  DirectorTeamDetail,
} from '../types';
import { getJson, postFormData } from './apiClient';

interface DirectorProjectsResponse {
  success: boolean;
  message?: string;
  projects: DirectorProject[];
}

interface DirectorTeamsResponse {
  success: boolean;
  message?: string;
  teams: DirectorTeam[];
}

interface DirectorRequestsResponse {
  success: boolean;
  message?: string;
  count: number;
  requests: DirectorRequest[];
}

export async function fetchDirectorProjects(directorId: string | number): Promise<DirectorProject[]> {
  const res = await getJson<DirectorProjectsResponse>('/get_director_projects.php', {
    director_id: directorId,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load projects');
  return res.projects || [];
}

export async function fetchDirectorTeams(directorId: string | number): Promise<DirectorTeam[]> {
  const res = await getJson<DirectorTeamsResponse>('/get_director_teams.php', {
    director_id: directorId,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load teams');
  return res.teams || [];
}

export async function fetchDirectorTeamDetail(teamId: number): Promise<DirectorTeamDetail> {
  const res = await getJson<DirectorTeamDetail & { message?: string }>(
    '/get_director_team_detail.php',
    { team_id: teamId }
  );
  if (!res.success) throw new Error(res.message || 'Failed to load team details');
  return res;
}

export async function fetchDirectorRequests(
  status: 'pending' | 'approved' | 'rejected' = 'pending',
  limit = 100
): Promise<DirectorRequest[]> {
  const res = await getJson<DirectorRequestsResponse>('/get_director_requests.php', {
    status,
    limit,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load requests');
  return res.requests || [];
}

export async function processManagerRequest(payload: {
  director_id: string | number;
  request_id: string | number;
  action: 'approve' | 'reject';
  comment?: string;
}): Promise<ApiBasicResponse & { request_id?: number }> {
  return postFormData('/process_manager_request.php', payload);
}
