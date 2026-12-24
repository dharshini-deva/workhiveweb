export type UserRole = 'Admin' | 'Director' | 'Manager' | 'HR' | 'Employee';

export const USER_ROLES: UserRole[] = ['Admin', 'Director', 'Manager', 'HR', 'Employee'];

export interface AuthUser {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
}

export interface UserProfile {
  id: string | number;
  role: string;
  full_name: string;
  email: string;
  phone: string;
  profile_image: string | null;
  dob: string;
}

export interface AdminUser {
  id: string;
  full_name: string;
  role: string;
  phone: string;
  email: string;
}

export interface DirectorProject {
  id: number;
  title: string;
  status: string;
  deadline: string;
  created_at: string;
  owner_name: string;
  teams_count: number;
}

export interface DirectorRequest {
  id: number | string;
  manager_id: number | string;
  manager_name: string;
  project_id: number | string;
  title: string;
  request_type: string;
  details: string;
  value: string;
  status: string;
  created_at: string;
}

export interface DirectorTeam {
  team_id: number;
  team_name: string;
  project_id: number;
  project_title: string | null;
  project_status: string | null;
  manager_name: string;
  team_size: number;
}

export interface TeamMemberItem {
  id: number;
  name: string;
  role: string;
  image: string | null;
}

export interface DirectorTeamDetail {
  success: boolean;
  team_name: string;
  project_title: string | null;
  project_status: string | null;
  managers: TeamMemberItem[];
  members: TeamMemberItem[];
}

export interface ManagerProject {
  id: number;
  manager_id: number;
  title: string;
  description: string;
  deadline: string;
  review_on: string;
  budget: string;
  status: string;
  created_at: string;
  updated_at: string;
  team_count?: number;
  member_count?: number;
  assigned_count?: number | string;
  files_count?: number | string;
}

export interface ManagerTeam {
  team_id: number | string;
  team_name: string;
  project_title: string | null;
  project_status: string | null;
  manager_name: string;
  team_size: number | string;
}

export interface ManagerPendingTask {
  id: number;
  task_name: string;
  description: string;
  task_status: string;
  created_at: string;
  project_title: string;
  project_id: number;
  employee_name: string;
  employee_id: number;
}

export interface SelectableUser {
  id: number;
  full_name: string;
  email: string;
  profile_image: string | null;
}

export interface HrEmployee {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  profile_image: string | null;
  is_active: number | string;
  status_text: string;
  created_at: string;
}

export interface LeaveRequest {
  id: number | string;
  user_id: number | string;
  employee_name?: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  duration: string;
  reason: string;
  status: string;
  created_at: string;
}

export interface EmployeeProject {
  id: number | string;
  title: string;
  deadline: string;
  review_on: string;
  status: string;
}

export interface DailyTask {
  id: number | string;
  task_name: string;
  status: string;
  description: string;
  created_at: string;
  project_title: string;
}

export interface Reminder {
  id: number | string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  day_id: number | string | null;
  repeat_everyday: number | string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  data: Record<string, unknown> | null;
  is_read: number;
  created_at: string;
  profile_image: string | null;
}

export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
  isError?: boolean;
}

export interface ApiBasicResponse {
  success: boolean;
  message: string;
  missing?: string[];
  error?: string;
}
