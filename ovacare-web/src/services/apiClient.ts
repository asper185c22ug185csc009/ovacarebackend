import axios from 'axios';

export const API_BASE_URL =
  ((import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api').replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Preserves PHP $_SESSION cookies (required by patient_details.php)
  timeout: 20000,
});

/**
 * Helper to build multipart/form-data payloads matching the PHP $_POST / $_FILES contracts.
 */
export function buildFormData(params: Record<string, string | number | Blob | File | null | undefined>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      if (value instanceof Blob) {
        form.append(key, value);
      } else {
        form.append(key, String(value));
      }
    }
  }
  return form;
}

/**
 * Helper for endpoints that expect standard x-www-form-urlencoded bodies.
 */
export function buildUrlEncoded(params: Record<string, string | number | null | undefined>): URLSearchParams {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      body.append(key, String(value));
    }
  }
  return body;
}
