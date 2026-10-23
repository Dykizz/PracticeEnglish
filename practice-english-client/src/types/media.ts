export interface PresignedUploadRequest {
  fileName: string;
  folder?: string;
  contentType?: string;
}

export interface PresignedUploadResponse {
  uploadUrl: string;
  publicUrl: string;
}

export interface MediaUploadResult {
  url: string;
  secureUrl: string;
  bytes?: number;
}
