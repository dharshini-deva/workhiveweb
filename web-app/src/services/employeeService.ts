import type { ApiBasicResponse, DailyTask, EmployeeProject, Reminder } from '../types';
import { getJson, postFormData, postJson } from './apiClient';

interface EmployeeProjectsResponse {
  success: boolean;
  message?: string;
  data: EmployeeProject[];
  total_count: number;
}

interface DailyTasksResponse {
  success: boolean;
  message?: string;
  tasks: DailyTask[];
}

interface RemindersResponse {
  success: boolean;
  message?: string;
  reminders: Reminder[];
}

export async function fetchEmployeeProjects(employeeId: string | number): Promise<EmployeeProject[]> {
  const res = await getJson<EmployeeProjectsResponse>('/get_employee_projects.php', {
    employee_id: employeeId,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load assigned projects');
  return res.data || [];
}

export async function fetchEmployeeDailyTasks(
  employeeId: string | number,
  date?: string
): Promise<DailyTask[]> {
  const res = await getJson<DailyTasksResponse>('/get_employee_daily_tasks.php', {
    employee_id: employeeId,
    date,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load daily tasks');
  return res.tasks || [];
}

export async function addDailyTask(payload: {
  project_id: string | number;
  employee_id: string | number;
  task_name: string;
  status: string;
  description: string;
}): Promise<ApiBasicResponse> {
  return postFormData('/employee_add_daily_task.php', payload);
}

export async function fetchEmployeeReminders(userId: string | number): Promise<Reminder[]> {
  const res = await getJson<RemindersResponse>('/get_employee_reminders.php', {
    user_id: userId,
  });
  if (!res.success) throw new Error(res.message || 'Failed to load reminders');
  return res.reminders || [];
}

export async function createReminder(payload: {
  user_id: number;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  day_id: number;
  repeat_everyday: number;
}): Promise<ApiBasicResponse> {
  // add_reminder.php reads JSON from php://input
  return postJson<ApiBasicResponse>('/add_reminder.php', payload);
}

export async function submitLeaveRequest(payload: {
  user_id: string | number;
  leave_type: string;
  start_date: string;
  end_date: string;
  duration: string;
  reason: string;
}): Promise<ApiBasicResponse> {
  return postFormData('/create_leave_request.php', payload);
}
