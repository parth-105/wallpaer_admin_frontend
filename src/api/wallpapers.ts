import apiClient from './client';
import { ApiResponse, PaginatedResponse, Wallpaper } from './types';

interface ListParams {
  page?: number;
  limit?: number;
  type?: 'static' | 'live' | 'all';
  status?: 'draft' | 'published' | 'all';
  search?: string;
}

type LoginApiResponse =
  | ApiResponse<{ token: string; admin: { id: string; email: string } }>
  | {
      success: boolean;
      token: string;
      admin: { id: string; email: string };
      message?: string;
    };

export async function login(email: string, password: string) {
  const { data } = await apiClient.post<LoginApiResponse>('/auth/login', { email, password });

  if ('token' in data && data.token) {
    return { token: data.token, admin: data.admin };
  }

  if (data.success && 'data' in data && data.data) {
    return data.data;
  }

  throw new Error(data.message ?? 'Login failed');
}

export async function fetchWallpapers(params: ListParams) {
  const query = new URLSearchParams();
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 50));
  query.set('status', params.status ?? 'all');
  if (params.type && params.type !== 'all') {
    query.set('type', params.type);
  }
  if (params.search) {
    query.set('search', params.search);
  }

  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Wallpaper>>>(
    `/public/wallpapers?${query.toString()}`
  );

  if (!data.success || !data.data) {
    throw new Error(data.message ?? 'Failed to fetch wallpapers');
  }

  return data.data;
}

export async function uploadWallpaper(formData: FormData) {
  const { data } = await apiClient.post<ApiResponse<Wallpaper>>('/admin/wallpapers', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (!data.success || !data.data) {
    throw new Error(data.message ?? 'Upload failed');
  }
  return data.data;
}

export async function updateWallpaper(id: string, payload: Record<string, unknown>) {
  const { data } = await apiClient.patch<ApiResponse<Wallpaper>>(`/admin/wallpapers/${id}`, payload);
  if (!data.success || !data.data) {
    throw new Error(data.message ?? 'Update failed');
  }
  return data.data;
}

export async function clearWallpaperRank(id: string) {
  const { data } = await apiClient.delete<ApiResponse<Wallpaper>>(`/admin/wallpapers/${id}/rank`);
  if (!data.success || !data.data) {
    throw new Error(data.message ?? 'Failed to clear rank');
  }
  return data.data;
}

export async function deleteWallpaper(id: string) {
  await apiClient.delete(`/admin/wallpapers/${id}`);
}
