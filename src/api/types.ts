export interface MediaInfo {
  publicId: string;
  url: string;
  resourceType: 'image' | 'video';
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  duration?: number;
  thumbnailUrl?: string;
}

export interface Wallpaper {
  _id: string;
  title: string;
  description?: string;
  type: 'static' | 'live';
  status: 'draft' | 'published';
  tags: string[];
  categories: string[];
  rank?: number | null;
  isFeatured: boolean;
  media: MediaInfo;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  metrics?: {
    clickCount: number;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  useFallback?: boolean;
}
