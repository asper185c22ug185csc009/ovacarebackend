export type UserRole = 'Patient' | 'Doctor';

export interface AppUser {
  id: number;
  role: UserRole;
  full_name: string;
  email: string;
  phone: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user?: {
    id: number | string;
    role: string;
    full_name: string;
    email: string;
    phone: string;
  };
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
}

export interface StatusMessageResponse {
  status: boolean;
  message?: string;
}

export interface PatientDetails {
  id: number;
  name: string;
  age: number;
  height_cm: number;
  weight_kg: number;
  bmi: number;
  hip_cm: number;
  waist_cm: number;
  marital_status: string;
  children_count: string;
  other_diseases: string;
  patient_since: string;
  blood_type?: string;
}

export interface ProfileResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
      id: number;
      role: string;
      full_name: string;
      email: string;
      phone: string;
      profile_path: string | null;
      profile_url: string | null;
    };
    patient_details: PatientDetails | null;
  };
}

export interface ProgressStats {
  steps: number;
  calories: number;
  sleep_hours: string | number;
}

export interface WeightPoint {
  month: string;
  value: number;
}

export interface ProgressResponse {
  status: boolean;
  message?: string;
  stats: ProgressStats;
  weight_progress: WeightPoint[];
}

export interface DailyProgressPayload {
  user_id: number;
  entry_date: string;
  steps: number;
  calories: number;
  sleep_hours: number;
  exercise_minutes: number;
}

export type CycleDayType = 'regular' | 'period' | 'ovulation';

export interface CycleDates {
  period_start: string;
  period_end: string;
  ovulation_start: string;
  ovulation_end: string;
}

export interface CycleResponse {
  success: boolean;
  message?: string;
  data?: CycleDates;
}

export type PCOSCategory = 'mild' | 'moderate' | 'severe';

export interface AssessmentResult {
  id: number;
  user_id: number;
  yes_count: number;
  sometimes_count: number;
  no_count: number;
  score_percent: number;
  category: PCOSCategory;
}

export interface AssessmentResponse {
  success: boolean;
  message: string;
  data?: AssessmentResult;
}

export interface VideoDTO {
  id: string | number;
  user_id?: string | number | null;
  title: string;
  description: string;
  video_name: string;
  video_path: string;
  video_size: string | number;
  video_type: string;
  created_at?: string | null;
  status?: string | null;
  video_url: string;
}

export interface VideosResponse {
  success: boolean;
  count?: number;
  data?: VideoDTO[];
  message?: string;
}

export interface NotificationItem {
  id: number;
  sender_id: number;
  sender_name: string;
  type: 'appointment_request' | 'appointment_update' | 'appointment_status' | string;
  reference_id: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  status: boolean;
  message?: string;
  notifications: NotificationItem[];
}

export interface DoctorPatientSummary {
  id: number;
  name: string;
  profile_image: string | null;
  status: 'Vital' | 'Moderate' | 'Stable' | string;
  last_updated: string;
}

export interface AllPatientsResponse {
  status: boolean;
  patients: DoctorPatientSummary[];
}

export interface DoctorAppointmentItem {
  id: number;
  patient_id: number;
  patient_name: string;
  patient_email: string;
  appointment_date: string;
  appointment_time: string;
  status: 'pending' | 'accepted' | 'rejected' | string;
  notes: string | null;
  created_at: string;
}

export interface DoctorAppointmentsResponse {
  success: boolean;
  message?: string;
  data: DoctorAppointmentItem[];
}

export interface PatientReportItem {
  id: number;
  file_name: string;
  file_path: string;
  file_url: string;
  file_size: number;
  file_type: string;
  status: string;
  upload_date: string;
}

export interface PatientReportsResponse {
  success: boolean;
  message?: string;
  data: PatientReportItem[];
}

export interface DoctorPatientStats {
  steps: number;
  calories: number;
  sleep_hours: string | number;
  exercise_minutes: number;
  weight: string | number;
  height: string | number;
}

export interface DoctorProgressResponse {
  success: boolean;
  message?: string;
  stats: DoctorPatientStats;
}

export interface AwarenessArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  colorClass: string;
  badgeBgClass: string;
  summary: string;
  paragraphs: string[];
  keyTakeaways: string[];
}

export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: string;
  isError?: boolean;
}
