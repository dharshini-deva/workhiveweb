import type { ApiBasicResponse, AuthUser, UserProfile, UserRole } from '../types';
import { postFormData } from './apiClient';

interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    id: string | number;
    role: UserRole;
    full_name: string;
    email: string;
  };
}

interface ProfileResponse {
  success: boolean;
  message: string;
  data?: UserProfile;
}

export async function loginUser(email: string, password: string, role: UserRole): Promise<{
  success: boolean;
  message: string;
  user?: AuthUser;
}> {
  const res = await postFormData<LoginResponse>('/login.php', {
    email: email.trim(),
    password,
    role,
  });

  if (res.success && res.data) {
    return {
      success: true,
      message: res.message || 'Login successful',
      user: {
        id: String(res.data.id),
        role: res.data.role,
        full_name: res.data.full_name,
        email: res.data.email,
      },
    };
  }
  return {
    success: false,
    message: res.message || 'Invalid credentials',
  };
}

export async function fetchUserProfile(userId: string | number): Promise<UserProfile> {
  const res = await postFormData<ProfileResponse>('/get_profile.php', {
    user_id: String(userId),
  });
  if (!res.success || !res.data) {
    throw new Error(res.message || 'Profile not found');
  }
  return res.data;
}

export async function updateUserDetails(payload: {
  user_id: string | number;
  full_name: string;
  email: string;
  phone: string;
  role: string;
}): Promise<ApiBasicResponse> {
  return postFormData<ApiBasicResponse>('/admin_update_user.php', payload);
}
