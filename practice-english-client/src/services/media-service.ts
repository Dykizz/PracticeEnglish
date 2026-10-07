import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api";
import {
  CloudinaryUploadResult,
  SignUploadRequest,
  SignUploadResponse,
} from "@/types/media";

export type UploadProgressPhase = "uploading" | "processing";

export const mediaService = {
  async getUploadSignature(payload: SignUploadRequest): Promise<SignUploadResponse> {
    const response = await apiClient.post<ApiResponse<SignUploadResponse>>(
      "/media/sign",
      payload
    );

    if (!response.data.data) {
      throw new Error(
        response.data.message || "Không thể khởi tạo chữ ký tải lên."
      );
    }

    return response.data.data;
  },

  async uploadDirectToCloudinary(
    file: File,
    signData: SignUploadResponse,
    onProgress?: (progress: number, phase: UploadProgressPhase) => void
  ): Promise<CloudinaryUploadResult> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", signData.apiKey);
    formData.append("timestamp", signData.timestamp.toString());
    formData.append("signature", signData.signature);
    formData.append("folder", signData.folder);

    const uploadUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/${signData.resourceType}/upload`;

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", uploadUrl);

      if (onProgress && xhr.upload) {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentage = Math.round((event.loaded / event.total) * 100);
            if (percentage < 100) {
              onProgress(percentage, "uploading");
            } else {
              onProgress(100, "processing");
            }
          }
        };

        xhr.upload.onload = () => {
          onProgress(100, "processing");
        };
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            resolve({
              url: data.url,
              secureUrl: data.secure_url,
              publicId: data.public_id,
              format: data.format,
              resourceType: data.resource_type,
              bytes: data.bytes,
              duration: data.duration,
            });
          } catch (err) {
            reject(new Error("Phản hồi không hợp lệ từ dịch vụ lưu trữ."));
          }
        } else {
          try {
            const errorData = JSON.parse(xhr.responseText);
            reject(
              new Error(
                errorData.error?.message || `Tải file thất bại (HTTP ${xhr.status})`
              )
            );
          } catch {
            reject(new Error(`Tải file thất bại (HTTP ${xhr.status})`));
          }
        }
      };

      xhr.onerror = () => {
        reject(new Error("Lỗi kết nối khi tải file lên máy chủ lưu trữ."));
      };

      xhr.send(formData);
    });
  },

  async deleteMedia(imageUrl: string): Promise<void> {
    const response = await apiClient.delete<ApiResponse<null>>("/media", {
      data: { imageUrl },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Không thể xóa tệp tin.");
    }
  },
};
