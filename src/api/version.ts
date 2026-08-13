import apiClient from './client';

export interface VersionConfig {
  minVersionCode: number;
  preReleaseBlocked: boolean;
  playStoreUrl: string;
  message: string;
}

export async function fetchVersionConfig(): Promise<VersionConfig> {
  const { data } = await apiClient.get('/admin/version-config');
  return data.data;
}

export async function updateVersionConfig(config: VersionConfig): Promise<VersionConfig> {
  const { data } = await apiClient.put('/admin/version-config', config);
  return data.data;
}
