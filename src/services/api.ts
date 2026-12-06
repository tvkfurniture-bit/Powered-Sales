import { ENV_CONFIG } from '../config/constants';
import type { ApiEnvelope } from '../types';

const TOKEN_STORAGE_KEY = 'saas_ops_session_token';
const BOOTSTRAP_CACHE_KEY = 'saas_ops_public_bootstrap_v1';
const BOOTSTRAP_TTL_MS = 3 * 60 * 1000;

export class ApiClientError extends Error {
  public readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code || 'API_ERROR';
  }
}

export function getStoredToken(): string {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token: string): void {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage unavailability in restricted contexts
  }
}

export function clearStoredToken(): void {
  setStoredToken('');
}

export function getGasEndpoint(): string {
  if (ENV_CONFIG.GAS_WEBAPP_URL) {
    return ENV_CONFIG.GAS_WEBAPP_URL;
  }
  try {
    return (sessionStorage.getItem('saas_gas_url_override') || '').trim();
  } catch {
    return '';
  }
}

export function isBackendConfigured(): boolean {
  return Boolean(getGasEndpoint());
}

/**
 * Sends a CORS-safe text/plain JSON POST request to the Google Apps Script Web App.
 * DEF-014 FIX: Increased timeout to 180000ms (3 minutes) to accommodate Google AI generation latency.
 */
export async function callApi<T>(
  action: string,
  payload: Record<string, unknown> = {},
  options: { skipAuth?: boolean; timeoutMs?: number } = {}
): Promise<T> {
  const endpoint = getGasEndpoint();
  if (!endpoint) {
    throw new ApiClientError(
      'BACKEND_NOT_CONFIGURED',
      'Google Apps Script Web App URL (VITE_GAS_WEBAPP_URL) is not configured yet.'
    );
  }

  const token = options.skipAuth ? '' : getStoredToken();
  const controller = new AbortController();

  // DEF-014 FIX: 180-second timeout ensures AI synthesis operations complete without browser abortion
  const timeoutMs = options.timeoutMs || 180000;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action,
        token,
        payload,
      }),
      signal: controller.signal,
    });
  } catch (err: unknown) {
    clearTimeout(timeout);
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiClientError(
        'TIMEOUT',
        'The server took too long to respond. Google AI is currently processing under heavy queue; please try again.'
      );
    }
    throw new ApiClientError(
      'NETWORK_ERROR',
      'Unable to reach the backend service. Please verify your internet connection and Apps Script deployment.'
    );
  } finally {
    clearTimeout(timeout);
  }

  let envelope: ApiEnvelope<T>;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiClientError('INVALID_RESPONSE', 'Received an unreadable response from the backend.');
  }

  if (!envelope.ok) {
    const code = envelope.error?.code || 'SERVER_ERROR';
    const message = envelope.error?.message || 'An unexpected server error occurred.';
    if (code === 'UNAUTHORIZED') {
      clearStoredToken();
    }
    throw new ApiClientError(code, message);
  }

  return envelope.data as T;
}

/**
 * Fetches public services, verified published testimonials, and public settings with 3-min cache.
 */
export async function fetchPublicBootstrap<T>(forceRefresh = false): Promise<T> {
  if (!forceRefresh) {
    try {
      const raw = sessionStorage.getItem(BOOTSTRAP_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { expiresAt: number; data: T };
        if (parsed.expiresAt > Date.now() && parsed.data) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore cache read error
    }
  }

  const data = await callApi<T>('public.bootstrap', {}, { skipAuth: true });
  try {
    sessionStorage.setItem(
      BOOTSTRAP_CACHE_KEY,
      JSON.stringify({ expiresAt: Date.now() + BOOTSTRAP_TTL_MS, data })
    );
  } catch {
    // Ignore storage quota error
  }
  return data;
}

export function invalidatePublicBootstrapCache(): void {
  try {
    sessionStorage.removeItem(BOOTSTRAP_CACHE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Validates and converts a browser File to Base64 payload for Google Drive upload.
 */
export async function prepareFileForDriveUpload(file: File): Promise<{
  fileName: string;
  mimeType: string;
  base64Data: string;
}> {
  const allowedMimes = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'text/plain',
    'text/csv',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (!allowedMimes.includes(file.type)) {
    throw new ApiClientError(
      'VALIDATION_ERROR',
      'Unsupported file format. Allowed: PDF, DOCX, PNG, JPG, TXT, CSV.'
    );
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new ApiClientError('VALIDATION_ERROR', 'File size must not exceed 5 MB.');
  }

  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new ApiClientError('FILE_READ_ERROR', 'Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  return {
    fileName: file.name,
    mimeType: file.type,
    base64Data,
  };
}
