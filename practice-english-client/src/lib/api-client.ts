import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';
import {
  CRYPTO_SESSION_EXPIRED_HEADER,
  CRYPTO_SESSION_HEADER,
  decryptPayloadEnvelope,
  ensureCryptoSession,
  isEncryptedEnvelope,
  isPayloadEncryptionEnabled,
  PAYLOAD_ENCRYPTED_HEADER,
  refreshCryptoSessionIfMatching,
} from '@/lib/payload-crypto';
import { ApiResponse } from '@/types/api';
import { UserDto } from '@/types/auth';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5176/api';

export const buildHubUrl = (hubPath: string): string => {
  const baseWithoutApi = API_BASE_URL.replace(/\/api\/?$/, '');
  const normalizedPath = hubPath.startsWith('/') ? hubPath : `/${hubPath}`;
  return `${baseWithoutApi}${normalizedPath}`;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

let accessToken: string | null = null;
let isRefreshing = false;
let unauthorizedHandler: (() => void) | null = null;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

export const registerUnauthorizedHandler = (handler: () => void) => {
  unauthorizedHandler = handler;
};

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else if (token) prom.resolve(token);
  });
  failedQueue = [];
};

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    if (
      isPayloadEncryptionEnabled() &&
      config.headers &&
      !config.url?.includes('/crypto/handshake')
    ) {
      const sessionId = await ensureCryptoSession(API_BASE_URL);
      config.headers[CRYPTO_SESSION_HEADER] = sessionId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  async (response) => {
    if (
      response.headers?.[PAYLOAD_ENCRYPTED_HEADER] === '1' &&
      isEncryptedEnvelope(response.data)
    ) {
      const requestSessionId = response.config?.headers?.[CRYPTO_SESSION_HEADER] as
        | string
        | undefined;
      response.data = await decryptPayloadEnvelope(response.data, requestSessionId);
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
      _cryptoRetry?: boolean;
    };

    const isCryptoExpired =
      error.response?.status === 428 ||
      error.response?.headers?.[CRYPTO_SESSION_EXPIRED_HEADER] === '1';

    if (
      originalRequest &&
      isCryptoExpired &&
      isPayloadEncryptionEnabled() &&
      !originalRequest._cryptoRetry &&
      !originalRequest.url?.includes('/crypto/handshake')
    ) {
      originalRequest._cryptoRetry = true;
      const failedSessionId = originalRequest.headers?.[CRYPTO_SESSION_HEADER] as
        | string
        | undefined;
      const newSessionId = await refreshCryptoSessionIfMatching(API_BASE_URL, failedSessionId);
      if (originalRequest.headers) {
        originalRequest.headers[CRYPTO_SESSION_HEADER] = newSessionId;
      }
      return apiClient(originalRequest);
    }

    if (
      error.response?.headers?.[PAYLOAD_ENCRYPTED_HEADER] === '1' &&
      isEncryptedEnvelope(error.response.data)
    ) {
      try {
        const requestSessionId = originalRequest?.headers?.[CRYPTO_SESSION_HEADER] as
          | string
          | undefined;
        error.response.data = await decryptPayloadEnvelope(error.response.data, requestSessionId);
      } catch {
        // Giữ nguyên error gốc nếu không thể giải mã (ví dụ phiên đã đổi)
      }
    }

    if (originalRequest && error.response?.status === 401) {
      const apiResp = error.response.data as ApiResponse | undefined;
      if (apiResp?.errors?.includes('SESSION_REVOKED')) {
        setAccessToken(null);
        unauthorizedHandler?.();
        if (typeof window !== 'undefined') {
          toast.error(
            apiResp.message || 'Phiên đăng nhập trên thiết bị này đã bị đăng xuất.',
            { id: 'session-revoked' }
          );
        }
        return Promise.reject(error);
      }

      const isAuthRoute =
        originalRequest.url?.includes('/auth/refresh-token') ||
        originalRequest.url?.includes('/auth/logout');

      if (!isAuthRoute && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise<string>((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const callRefreshToken = async (cryptoSessionId?: string) => {
            const refreshHeaders: Record<string, string> = {};
            if (cryptoSessionId) {
              refreshHeaders[CRYPTO_SESSION_HEADER] = cryptoSessionId;
            }
            return axios.post<ApiResponse<UserDto>>(
              `${API_BASE_URL}/auth/refresh-token`,
              {},
              { withCredentials: true, headers: refreshHeaders }
            );
          };

          let refreshCryptoSessionId = isPayloadEncryptionEnabled()
            ? await ensureCryptoSession(API_BASE_URL)
            : undefined;

          let response;
          try {
            response = await callRefreshToken(refreshCryptoSessionId);
          } catch (err) {
            if (
              isPayloadEncryptionEnabled() &&
              axios.isAxiosError(err) &&
              (err.response?.status === 428 ||
                err.response?.headers?.[CRYPTO_SESSION_EXPIRED_HEADER] === '1')
            ) {
              refreshCryptoSessionId = await refreshCryptoSessionIfMatching(
                API_BASE_URL,
                refreshCryptoSessionId
              );
              response = await callRefreshToken(refreshCryptoSessionId);
            } else {
              throw err;
            }
          }

          if (
            response.headers?.[PAYLOAD_ENCRYPTED_HEADER] === '1' &&
            isEncryptedEnvelope(response.data)
          ) {
            response.data = await decryptPayloadEnvelope<ApiResponse<UserDto>>(
              response.data,
              refreshCryptoSessionId
            );
          }

          const newAccessToken = response.data.data?.token;
          if (!newAccessToken) {
            throw new Error('Không nhận được access token mới.');
          }

          setAccessToken(newAccessToken);
          processQueue(null, newAccessToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);

          if (axios.isAxiosError(refreshError) && refreshError.response?.status === 429) {
            if (typeof window !== 'undefined') {
              toast.warning('Bạn thao tác quá nhanh, vui lòng thử lại sau giây lát.');
            }
            return Promise.reject(refreshError);
          }

          setAccessToken(null);
          unauthorizedHandler?.();

          if (typeof window !== 'undefined' && window.location.pathname !== '/dashboard') {
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.href = '/dashboard';
          }
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }
    }

    if (typeof window !== 'undefined') {
      const apiResponse = error.response?.data as ApiResponse | undefined;
      const firstErrorCode = apiResponse?.errors?.[0];

      if (error.response?.status === 403 && firstErrorCode === 'ACCOUNT_LOCKED') {
        setAccessToken(null);
        unauthorizedHandler?.();
        const lockMessage = apiResponse?.message || 'Tài khoản của bạn đã bị khóa.';
        if (window.location.pathname !== '/account-locked') {
          const query = new URLSearchParams({ reason: lockMessage }).toString();
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = `/account-locked?${query}`;
        } else {
          toast.error(lockMessage);
        }
        return Promise.reject(error);
      }

      const isInternalErrorCode =
        firstErrorCode === 'ACCOUNT_LOCKED' ||
        firstErrorCode === 'SESSION_REVOKED' ||
        firstErrorCode === 'PERMISSION_DENIED' ||
        firstErrorCode === 'RATE_LIMIT_EXCEEDED' ||
        firstErrorCode === 'INSUFFICIENT_CREDITS' ||
        firstErrorCode === 'CRYPTO_SESSION_EXPIRED' ||
        firstErrorCode === 'CRYPTO_SESSION_REQUIRED';

      const errorMessage =
        (isInternalErrorCode ? apiResponse?.message : firstErrorCode) ||
        apiResponse?.message ||
        error.message ||
        'Đã xảy ra lỗi, vui lòng thử lại sau.';

      const isSilentCheck =
        axios.isCancel(error) ||
        error.code === 'ERR_CANCELED' ||
        originalRequest?.url?.includes('/auth/refresh-token') ||
        Boolean((originalRequest as { skipErrorToast?: boolean })?.skipErrorToast);

      if (!isSilentCheck) {
        if (error.response?.status === 429) {
          toast.warning(errorMessage);
        } else {
          toast.error(errorMessage);
        }
      }
    }

    return Promise.reject(error);
  }
);
