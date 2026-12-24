const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

/**
 * Rewrites backend absolute URLs (e.g. http://localhost/ovacare_api/uploads/...)
 * so they always work cleanly through the active Vite proxy or configured API base.
 */
export function resolveMediaUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Match /ovacare_api/<rest>
  const match = trimmed.match(/\/ovacare_api\/(.+)$/i);
  if (match && match[1]) {
    const cleanBase = API_BASE.replace(/\/+$/, '');
    return `${cleanBase}/${match[1].replace(/^\/+/, '')}`;
  }

  // Relative uploads/... path
  if (!/^https?:\/\//i.test(trimmed)) {
    const cleanBase = API_BASE.replace(/\/+$/, '');
    return `${cleanBase}/${trimmed.replace(/^\/+/, '')}`;
  }

  return trimmed;
}

export function getInitials(name?: string | null): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDate(input?: string | null): string {
  if (!input) return '—';
  const parsed = new Date(input.replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return input;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(input?: string | null): string {
  if (!input) return '—';
  const parsed = new Date(input.replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return input;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatFileSize(bytes?: number | string | null): string {
  const num = typeof bytes === 'string' ? Number(bytes) : bytes ?? 0;
  if (!num || Number.isNaN(num)) return '—';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export function calculateBmi(weightKg: string | number, heightCm: string | number): string {
  const w = Number(weightKg);
  const h = Number(heightCm);
  if (!w || !h || h <= 0) return '—';
  const hm = h / 100;
  return (w / (hm * hm)).toFixed(1);
}

export function getBmiLabel(bmiStr: string): { label: string; color: string } | null {
  const bmi = Number(bmiStr);
  if (!bmi || Number.isNaN(bmi)) return null;
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-sky-600 bg-sky-50 border-sky-200' };
  if (bmi < 25) return { label: 'Normal', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-amber-600 bg-amber-50 border-amber-200' };
  return { label: 'Obese', color: 'text-rose-600 bg-rose-50 border-rose-200' };
}

export function toYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayYMD(): string {
  return toYMD(new Date());
}

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err && typeof err === 'object') {
    const maybeAxios = err as {
      response?: { data?: { message?: string }; status?: number };
      message?: string;
      code?: string;
    };
    if (maybeAxios.response?.data?.message) {
      return maybeAxios.response.data.message;
    }
    if (maybeAxios.code === 'ERR_NETWORK') {
      return 'Unable to connect to the OvaCare PHP backend. Make sure XAMPP Apache & MySQL are running and ovacare_api is placed in htdocs.';
    }
    if (maybeAxios.message) return maybeAxios.message;
  }
  return fallback;
}
