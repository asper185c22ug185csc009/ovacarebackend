import { apiClient, buildFormData, buildUrlEncoded } from './apiClient';
import type {
  ApiMessageResponse,
  AssessmentResponse,
  CycleResponse,
  DailyProgressPayload,
  ProfileResponse,
  ProgressResponse,
  StatusMessageResponse,
  VideosResponse,
} from '../types';

export const patientService = {
  async savePatientDetails(payload: {
    user_id: number;
    name: string;
    age: string | number;
    height_cm: string | number;
    weight_kg: string | number;
    hip_cm: string | number;
    waist_cm: string | number;
    marital_status: string;
    children_count: string;
    other_diseases: string;
  }): Promise<ApiMessageResponse> {
    const form = buildFormData(payload);
    const { data } = await apiClient.post<ApiMessageResponse>('/patient_details.php', form);
    return data;
  },

  async getProfile(userId: number): Promise<ProfileResponse> {
    const body = buildUrlEncoded({ user_id: userId });
    const { data } = await apiClient.post<ProfileResponse>('/get_profile.php', body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return data;
  },

  async updateProfile(payload: {
    user_id: number;
    full_name?: string;
    email?: string;
    phone?: string;
    age?: string;
    height_cm?: string;
    weight_kg?: string;
    blood_type?: string;
    profile_image?: File | null;
  }): Promise<ApiMessageResponse> {
    const form = new FormData();
    form.append('user_id', String(payload.user_id));

    const textFields: Array<[string, string | undefined]> = [
      ['full_name', payload.full_name],
      ['email', payload.email],
      ['phone', payload.phone],
      ['age', payload.age],
      ['height_cm', payload.height_cm],
      ['weight_kg', payload.weight_kg],
      ['blood_type', payload.blood_type],
    ];

    for (const [key, val] of textFields) {
      if (val !== undefined && val.trim() !== '') {
        form.append(key, val.trim());
      }
    }

    if (payload.profile_image) {
      form.append('profile_image', payload.profile_image);
    }

    const { data } = await apiClient.post<ApiMessageResponse>('/update_profile.php', form);
    return data;
  },

  async getProgress(userId: number): Promise<ProgressResponse> {
    const form = buildFormData({ user_id: userId });
    const { data } = await apiClient.post<ProgressResponse>('/get_progress.php', form);
    return data;
  },

  async submitDailyProgress(payload: DailyProgressPayload): Promise<ApiMessageResponse> {
    const form = buildFormData({
      user_id: payload.user_id,
      entry_date: payload.entry_date,
      steps: payload.steps,
      calories: payload.calories,
      sleep_hours: payload.sleep_hours,
      exercise_minutes: payload.exercise_minutes,
    });
    const { data } = await apiClient.post<ApiMessageResponse>('/submit_daily_progress.php', form);
    return data;
  },

  async submitPcosAssessment(userId: number, answers: string[]): Promise<AssessmentResponse> {
    // submit_pcos_assessment.php reads raw JSON containing { user_id, answers: string[10] }
    const { data } = await apiClient.post<AssessmentResponse>(
      '/submit_pcos_assessment.php',
      { user_id: userId, answers },
      { headers: { 'Content-Type': 'application/json' } }
    );
    return data;
  },

  async submitCalendar(payload: {
    user_id: number;
    period_start: string;
    period_end: string;
    ovulation_start: string;
    ovulation_end: string;
  }): Promise<ApiMessageResponse> {
    const form = buildFormData(payload);
    const { data } = await apiClient.post<ApiMessageResponse>('/submit_calendar.php', form);
    return data;
  },

  async getLatestCalendar(userId: number): Promise<CycleResponse> {
    const form = buildFormData({ user_id: userId });
    const { data } = await apiClient.post<CycleResponse>('/doctor_view_calendar.php', form);
    return data;
  },

  async uploadReport(userId: number, file: File, onProgress?: (pct: number) => void): Promise<ApiMessageResponse> {
    const form = new FormData();
    form.append('user_id', String(userId));
    form.append('report', file); // MUST be named 'report' per upload_report.php

    const { data } = await apiClient.post<ApiMessageResponse>('/upload_report.php', form, {
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    });
    return data;
  },

  async getVideos(): Promise<VideosResponse> {
    const { data } = await apiClient.get<VideosResponse>('/get_videos.php');
    return data;
  },

  async bookAppointment(payload: {
    patient_id: number;
    doctor_id: number;
    appointment_date: string;
    appointment_time: string;
    notes: string;
  }): Promise<StatusMessageResponse> {
    // Note exact filename spelling in PHP backend: appoinmentsubmit.php
    const form = buildFormData(payload);
    const { data } = await apiClient.post<StatusMessageResponse>('/appoinmentsubmit.php', form);
    return data;
  },
};
