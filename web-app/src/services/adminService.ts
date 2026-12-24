import type { AdminUser, ApiBasicResponse } from '../types';
import { getJson, postFormData, postJson, postMultipart } from './apiClient';

export async function fetchAllUsers(): Promise<AdminUser[]> {
  const data = await getJson<AdminUser[]>('/admin_fetch_users.php');
  return Array.isArray(data) ? data : [];
}

export async function createUserAccount(payload: {
  admin_id: string | number;
  role: string;
  full_name: string;
  email: string;
  password: string;
  phone: string;
  dob: string;
  profile_image: File;
  resume: File;
}): Promise<ApiBasicResponse> {
  const form = new FormData();
  form.append('admin_id', String(payload.admin_id));
  form.append('role', payload.role);
  form.append('full_name', payload.full_name.trim());
  form.append('email', payload.email.trim());
  form.append('password', payload.password);
  form.append('phone', payload.phone.trim());
  form.append('dob', payload.dob);
  form.append('profile_image', payload.profile_image);
  form.append('resume', payload.resume);
  return postMultipart<ApiBasicResponse>('/create_user.php', form);
}

export async function updateAdminUser(payload: {
  user_id: string | number;
  full_name: string;
  email: string;
  phone: string;
  role: string;
}): Promise<ApiBasicResponse> {
  return postFormData<ApiBasicResponse>('/admin_update_user.php', payload);
}

export async function deleteAdminUser(userId: string | number): Promise<ApiBasicResponse> {
  // admin_delete_user.php reads JSON body from php://input
  return postJson<ApiBasicResponse>('/admin_delete_user.php', {
    user_id: String(userId),
  });
}
