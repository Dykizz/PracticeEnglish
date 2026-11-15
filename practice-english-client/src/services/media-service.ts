import { apiClient } from "@/lib/api-client";
import { compressAudioToOpus, compressImage } from "@/lib/media-compressor";
import { ApiResponse } from "@/types/api";
import {
  MediaUploadResult,
  PresignedUploadRequest,
  PresignedUploadResponse,
} from "@/types/media";

export type UploadProgressPhase = "uploading" | "processing";

export const mediaService = {
  async getPresignedUrl(payload: PresignedUploadRequest): Promise<PresignedUploadResponse> {
    const response = await apiClient.post<ApiResponse<PresignedUploadResponse>>(
      "/media/presign",
      payload
    );

    if (!response.data.data) {
      throw new Error(response.data.message || "Không thể khởi tạo URL tải lên.");
    }

    return response.data.data;
  },

  async uploadDirectToR2(
    file: File,
    uploadUrl: string,
    publicUrl: string,
    onProgress?: (progress: number, phase: UploadProgressPhase) => void
  ): Promise<MediaUploadResult> {
    const contentType = file.type || "application/octet-stream";

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl);
      xhr.setRequestHeader("Content-Type", contentType);

      if (onProgress && xhr.upload) {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentage = Math.round((event.loaded / event.total) * 100);
            onProgress(percentage, percentage < 100 ? "uploading" : "processing");
          }
        };

        xhr.upload.onload = () => {
          onProgress(100, "processing");
        };
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            url: publicUrl,
            secureUrl: publicUrl,
            bytes: file.size,
          });
        } else {
          reject(
            new Error(
              `Tải tệp lên Cloudflare R2 thất bại (HTTP ${xhr.status}). Vui lòng kiểm tra CORS trên Cloudflare.`
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(
          new Error(
            "Lỗi kết nối khi tải tệp lên Cloudflare R2. Vui lòng đảm bảo CORS Policy của Bucket đã cho phép phương thức PUT."
          )
        );
      };

      xhr.send(file);
    });
  },

  async uploadMedia(
    file: File,
    folder = "general",
    onProgress?: (progress: number, phase: UploadProgressPhase) => void
  ): Promise<MediaUploadResult> {
    let fileToUpload = file;
    if (file.type.startsWith("image/")) {
      fileToUpload = await compressImage(file, {
        outputType: "image/webp",
        quality: 0.85,
        maxWidth: 1920,
        maxHeight: 1920,
      });
    } else if (file.type.startsWith("audio/")) {
      fileToUpload = await compressAudioToOpus(file);
    }

    const contentType = fileToUpload.type || "application/octet-stream";

    const { uploadUrl, publicUrl } = await this.getPresignedUrl({
      fileName: fileToUpload.name,
      folder,
      contentType,
    });

    return this.uploadDirectToR2(fileToUpload, uploadUrl, publicUrl, onProgress);
  },

  async deleteMedia(imageUrl: string): Promise<void> {
    if (!imageUrl) return;

    const response = await apiClient.delete<ApiResponse<null>>("/media", {
      data: { imageUrl },
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Không thể xóa tệp tin.");
    }
  },
};
