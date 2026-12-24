import axios, { AxiosError, type AxiosRequestConfig } from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (response) => {
    // Handle PHP endpoints that accidentally emit HTML notices before JSON
    if (typeof response.data === 'string') {
      const trimmed = response.data.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          response.data = JSON.parse(trimmed);
        } catch {
          // leave as string
        }
      }
    }
    return response;
  },
  (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    if (err.code === 'ECONNABORTED') {
      return 'Request timed out. Verify your PHP backend is running.';
    }
    if (!err.response) {
      return 'Unable to reach the WorkHive PHP server. Check that Apache/PHP is running and VITE_BACKEND_ORIGIN is configured.';
    }
    const data = err.response.data;
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return data.message;
    }
    if (err.response.status >= 500) {
      return 'Server error from the PHP backend. Check PHP/MySQL logs.';
    }
    return err.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

export async function getJson<T>(url: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const { data } = await api.get<T>(url, { params });
  return data;
}

export async function postFormData<T>(
  url: string,
  params: Record<string, string | number | boolean | undefined>,
  config?: AxiosRequestConfig
): Promise<T> {
  const form = new FormData();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      form.append(key, String(value));
    }
  });
  const { data } = await api.post<T>(url, form, config);
  return data;
}

export async function postMultipart<T>(
  url: string,
  formData: FormData,
  config?: AxiosRequestConfig
): Promise<T> {
  const { data } = await api.post<T>(url, formData, {
    ...config,
    headers: {
      ...(config?.headers || {}),
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
}

export async function postJson<T>(
  url: string,
  body: Record<string, unknown>,
  config?: AxiosRequestConfig
): Promise<T> {
  const { data } = await api.post<T>(url, body, {
    ...config,
    headers: {
      ...(config?.headers || {}),
      'Content-Type': 'application/json',
    },
  });
  return data;
}
