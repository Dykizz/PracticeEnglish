export type CloudinaryResourceType = "image" | "video" | "raw" | "auto";

export interface SignUploadRequest {
  resourceType: "image" | "video" | "raw";
  folder?: string;
}

export interface SignUploadResponse {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
  resourceType: string;
}

export interface CloudinaryUploadResult {
  url: string;
  secureUrl: string;
  publicId: string;
  format: string;
  resourceType: string;
  bytes: number;
  duration?: number;
}
