import apiClient from './client';
import { ApiResponse, PaginatedResponse, Wallpaper, SystemStats } from './types';

interface ListParams {
  page?: number;
  limit?: number;
  type?: 'static' | 'live' | 'all';
  status?: 'draft' | 'published' | 'all';
  search?: string;
}

interface CloudinaryUploadParamsResponse {
  uploadUrl?: string;
  cloudName?: string;
  params: {
    timestamp: string;
    signature: string;
    api_key: string;
    resource_type: 'image' | 'video';
    folder?: string;
    [key: string]: string | undefined;
  };
}

interface CloudinaryUploadParams {
  signature: string;
  timestamp: string;
  api_key: string;
  resourceType: 'image' | 'video';
  folder?: string;
  cloudName?: string;
  uploadUrl?: string;
}

interface CloudinaryUploadResponse {
  public_id: string;
  secure_url: string;
  resource_type: 'image' | 'video';
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  duration?: number;
}

const FILE_SIZE_THRESHOLD = 4 * 1024 * 1024; // 4MB in bytes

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

/**
 * Get signed upload parameters from backend for Cloudinary direct upload
 */
export async function getUploadParams(type: 'static' | 'live'): Promise<CloudinaryUploadParams> {
  const response = await apiClient.get<ApiResponse<CloudinaryUploadParamsResponse>>('/admin/upload-params', {
    params: { type },
  });

  // Log full response for debugging (development only)
  if (import.meta.env.DEV) {
    console.log('Upload params response:', JSON.stringify(response.data, null, 2));
  }

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message ?? 'Failed to get upload parameters');
  }

  const responseData = response.data.data;
  const params = responseData.params;

  // Log params to verify api_key exists (development only)
  if (import.meta.env.DEV) {
    console.log('Extracted params:', params);
    console.log('api_key value:', params.api_key, 'type:', typeof params.api_key);
  }

  // Validate api_key exists and is a string
  if (!params.api_key || typeof params.api_key !== 'string') {
    console.error('api_key is missing or invalid:', params.api_key);
    throw new Error('Invalid upload parameters: api_key is required');
  }

  // Map backend response to our internal structure
  const uploadParams: CloudinaryUploadParams = {
    signature: params.signature,
    timestamp: String(params.timestamp), // Ensure timestamp is a string
    api_key: params.api_key,
    resourceType: params.resource_type,
    folder: params.folder,
    cloudName: responseData.cloudName,
    uploadUrl: responseData.uploadUrl,
  };

  if (import.meta.env.DEV) {
    console.log('Mapped upload params:', uploadParams);
  }
  return uploadParams;
}

/**
 * Upload file directly to Cloudinary using signed parameters
 */
export async function uploadToCloudinary(
  file: File,
  params: CloudinaryUploadParams,
  onProgress?: (progress: number) => void
): Promise<CloudinaryUploadResponse> {
  const formData = new FormData();

  // Append parameters in the correct order: file, timestamp, signature, api_key, resource_type, folder
  formData.append('file', file);
  formData.append('timestamp', String(params.timestamp)); // Ensure timestamp is a string
  formData.append('signature', params.signature);
  
  // Explicitly append api_key - this is critical
  if (!params.api_key || typeof params.api_key !== 'string') {
    console.error('api_key is missing or invalid before FormData append:', params.api_key);
    throw new Error('api_key is required for Cloudinary upload');
  }
  formData.append('api_key', params.api_key);
  
  formData.append('resource_type', params.resourceType);

  if (params.folder) {
    formData.append('folder', params.folder);
  }

  // Log FormData contents for debugging (development only)
  if (import.meta.env.DEV) {
    console.log('FormData entries before upload:');
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}: [File] ${value.name} (${value.size} bytes)`);
      } else {
        console.log(`  ${key}: ${value}`);
      }
    }
  }

  // Verify api_key is in FormData
  const apiKeyValue = formData.get('api_key');
  if (!apiKeyValue || typeof apiKeyValue !== 'string') {
    console.error('api_key not found in FormData after append');
    throw new Error('Failed to add api_key to upload request');
  }
  if (import.meta.env.DEV) {
    console.log('Verified api_key in FormData:', apiKeyValue);
  }

  // Get upload URL - prefer backend-provided URL, then env var, then construct from cloud name
  let uploadUrl: string;
  if (params.uploadUrl) {
    uploadUrl = params.uploadUrl;
  } else {
    const cloudName =
      params.cloudName || import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'your-cloud-name';
    const baseUrl = import.meta.env.VITE_CLOUDINARY_UPLOAD_URL || 'https://api.cloudinary.com/v1_1';
    uploadUrl = `${baseUrl}/${cloudName}/${params.resourceType}/upload`;
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        const progress = (event.loaded / event.total) * 100;
        onProgress(progress);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText) as CloudinaryUploadResponse;
          resolve(response);
        } catch (error) {
          reject(new Error('Failed to parse Cloudinary response'));
        }
      } else {
        try {
          const error = JSON.parse(xhr.responseText);
          reject(new Error(error.error?.message || 'Upload to Cloudinary failed'));
        } catch {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error during upload'));
    });

    xhr.addEventListener('abort', () => {
      reject(new Error('Upload was aborted'));
    });

    xhr.open('POST', uploadUrl);
    xhr.send(formData);
  });
}

/**
 * Create wallpaper record with Cloudinary URL
 */
export async function createWallpaperWithCloudinaryUrl(
  cloudinaryResponse: CloudinaryUploadResponse,
  metadata: {
    title: string;
    description?: string;
    type: 'static' | 'live';
    status: 'draft' | 'published';
    rank?: string;
    tags?: string;
    categories?: string;
  }
) {
  const payload: Record<string, unknown> = {
    title: metadata.title,
    type: metadata.type,
    status: metadata.status,
    cloudinaryUrl: cloudinaryResponse.secure_url,
    cloudinaryPublicId: cloudinaryResponse.public_id,
    mediaInfo: {
      publicId: cloudinaryResponse.public_id,
      url: cloudinaryResponse.secure_url,
      resourceType: cloudinaryResponse.resource_type,
      format: cloudinaryResponse.format,
      bytes: cloudinaryResponse.bytes,
      width: cloudinaryResponse.width,
      height: cloudinaryResponse.height,
      duration: cloudinaryResponse.duration,
    },
  };

  if (metadata.description) payload.description = metadata.description;
  if (metadata.rank) payload.rank = parseInt(metadata.rank, 10);
  if (metadata.tags) payload.tags = metadata.tags.split(',').map((t) => t.trim()).filter(Boolean);
  if (metadata.categories)
    payload.categories = metadata.categories.split(',').map((c) => c.trim()).filter(Boolean);

  const { data } = await apiClient.post<ApiResponse<Wallpaper>>('/admin/wallpapers', payload);
  if (!data.success || !data.data) {
    throw new Error(data.message ?? 'Failed to create wallpaper record');
  }
  return data.data;
}

/**
 * Upload wallpaper - automatically chooses server upload (< 4MB) or Cloudinary direct upload (>= 4MB)
 */
export async function uploadWallpaper(
  formData: FormData,
  onProgress?: (progress: number) => void
): Promise<Wallpaper> {
  const file = formData.get('media') as File;
  if (!file) {
    throw new Error('No file provided');
  }

  const fileSize = file.size;
  const type = (formData.get('type') as 'static' | 'live') || 'static';

  // For files >= 4MB, use Cloudinary direct upload
  if (fileSize >= FILE_SIZE_THRESHOLD) {
    // Extract metadata from FormData
    const metadata = {
      title: formData.get('title') as string,
      description: (formData.get('description') as string) || undefined,
      type,
      status: (formData.get('status') as 'draft' | 'published') || 'published',
      rank: (formData.get('rank') as string) || undefined,
      tags: (formData.get('tags') as string) || undefined,
      categories: (formData.get('categories') as string) || undefined,
    };

    // Get signed upload parameters
    const uploadParams = await getUploadParams(type);

    // Upload directly to Cloudinary
    const cloudinaryResponse = await uploadToCloudinary(file, uploadParams, onProgress);

    // Create wallpaper record with Cloudinary URL
    return createWallpaperWithCloudinaryUrl(cloudinaryResponse, metadata);
  }

  // For files < 4MB, use existing server upload flow
  const { data } = await apiClient.post<ApiResponse<Wallpaper>>('/admin/wallpapers', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const progress = (progressEvent.loaded / progressEvent.total) * 100;
        onProgress(progress);
      }
    },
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

export async function triggerAutoImport(config?: {
  pexelsPhotos?: number;
  pexelsVideos?: number;
  pixabayPhotos?: number;
  pixabayVideos?: number;
  wallhavenPhotos?: number;
}) {
  const { data } = await apiClient.post<ApiResponse<{ message: string }>>('/admin/auto-import', config ?? {});
  if (!data.success) {
    throw new Error(data.message ?? 'Auto-import failed');
  }
  return data.data;
}

export async function fetchSystemStats() {
  const { data } = await apiClient.get<ApiResponse<SystemStats>>('/admin/stats');
  if (!data.success || !data.data) {
    throw new Error(data.message ?? 'Failed to fetch system stats');
  }
  return data.data;
}

