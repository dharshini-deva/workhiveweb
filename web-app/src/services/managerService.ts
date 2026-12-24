import type {
  ApiBasicResponse,
  ManagerPendingTask,
  ManagerProject,
  ManagerTeam,
  SelectableUser,
} from '../types';
import { getJson, postFormData, postMultipart } from './apiClient';

interface ManagerProjectsResponse {
  success: boolean;
  message?: string;
  projects: ManagerProject[];
}

interface ManagerTeamsResponse {
  success: boolean;
  message?: string;
  teams: ManagerTeam[];
}

interface PendingTasksResponse {
  success: boolean;
  message?: string;
  tasks: ManagerPendingTask[];
  count: number;
}

interface SelectableUsersResponse {
  success: boolean;
  message?: string;
  data: SelectableUser[];
}

export async function fetchManagerProjects(managerId: string | number): Promise<ManagerProject[]> {
  const res = await getJson<ManagerProjectsResponse>('/get_manager_projects.php', {
    manager_id: managerId,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load manager projects');
  return res.projects || [];
}

export async function createProject(payload: {
  manager_id: string | number;
  title: string;
  description: string;
  deadline: string;
  review_on: string;
  budget: string;
}): Promise<ApiBasicResponse & { project?: { project_id: number } }> {
  return postFormData('/create_project.php', payload);
}

export async function uploadProjectFile(projectId: number | string, file: File): Promise<{
  success: boolean;
  message: string;
  data?: { file_id: number; file_name: string; file_path: string; uploaded_at: string };
}> {
  const form = new FormData();
  form.append('project_id', String(projectId));
  form.append('file', file);
  return postMultipart('/upload_project_file.php', form);
}

export async function fetchManagerTeams(managerId: string | number): Promise<ManagerTeam[]> {
  const res = await getJson<ManagerTeamsResponse>('/get_manager_teams.php', {
    manager_id: managerId,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load teams');
  return res.teams || [];
}

export async function fetchUsersByRole(role: 'Manager' | 'Employee'): Promise<SelectableUser[]> {
  const res = await postFormData<SelectableUsersResponse>('/get_users.php', { role });
  if (!res.success) throw new Error(res.message || 'Failed to load users');
  return res.data || [];
}

export async function createTeam(payload: {
  creator_id: string | number;
  project_id: string | number;
  team_name: string;
  manager_ids: number[];
  member_ids: number[];
}): Promise<ApiBasicResponse> {
  return postFormData('/create_team.php', {
    creator_id: String(payload.creator_id),
    project_id: String(payload.project_id),
    team_name: payload.team_name.trim(),
    managers: JSON.stringify(payload.manager_ids),
    members: JSON.stringify(payload.member_ids),
  });
}

export async function fetchPendingTasks(managerId: string | number): Promise<ManagerPendingTask[]> {
  const res = await getJson<PendingTasksResponse>('/manager_get_pending_tasks.php', {
    manager_id: managerId,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load pending tasks');
  return res.tasks || [];
}

export async function reviewDailyTask(payload: {
  task_id: number;
  status: 'approved' | 'rejected';
  comment: string;
  manager_id: string | number;
}): Promise<ApiBasicResponse> {
  return postFormData('/manager_review_task.php', payload);
}

export async function createManagerRequest(payload: {
  manager_id: string | number;
  project_id: string | number;
  title: string;
  request_type: string;
  details: string;
  value: string;
}): Promise<ApiBasicResponse & { request_id?: number }> {
  return postFormData('/create_manager_request.php', payload);
}
