import type { ApiBasicResponse, HrEmployee, LeaveRequest } from '../types';
import { getJson, postFormData } from './apiClient';

interface HrListResponse {
  success: boolean;
  type: 'list';
  count: number;
  data: HrEmployee[];
  message?: string;
}

interface HrSingleResponse {
  success: boolean;
  type: 'single';
  data?: HrEmployee;
  message?: string;
}

interface LeavesResponse {
  success: boolean;
  data: LeaveRequest[];
  message?: string;
}

export async function fetchHrDirectory(): Promise<HrEmployee[]> {
  const res = await getJson<HrListResponse>('/get_hr.php');
  if (!res.success) throw new Error(res.message || 'Failed to load employees');
  return res.data || [];
}

export async function fetchHrEmployeeById(employeeId: string | number): Promise<HrEmployee> {
  const res = await getJson<HrSingleResponse>('/get_hr.php', { employee_id: employeeId });
  if (!res.success || !res.data) throw new Error(res.message || 'Employee not found');
  return res.data;
}

export async function fetchLeaveRequests(): Promise<LeaveRequest[]> {
  const res = await getJson<LeavesResponse>('/get_pending_leaves.php');
  if (!res.success) throw new Error(res.message || 'Failed to load leave requests');
  return res.data || [];
}

export async function processLeaveRequest(payload: {
  leave_id: string | number;
  action: 'accept' | 'reject' | 'delete';
  hr_id: string | number;
}): Promise<ApiBasicResponse> {
  return postFormData('/process_leave_request.php', payload);
}
