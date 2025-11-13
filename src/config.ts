export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

export const STORAGE_KEYS = {
  token: 'wallpaper_admin_token',
  admin: 'wallpaper_admin_info',
} as const;
