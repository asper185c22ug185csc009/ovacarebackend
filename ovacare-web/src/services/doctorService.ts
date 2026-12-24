import { apiClient, buildFormData, buildUrlEncoded } from './apiClient';
import type {
  AllPatientsResponse,
  ApiMessageResponse,
  CycleResponse,
  DoctorAppointmentsResponse,
  DoctorProgressResponse,
  PatientReportsResponse,
} from '../types';

export const doctorService = {
  async getAllPatients(): Promise<AllPatientsResponse> {
    const { data } = await apiClient.get<AllPatientsResponse>('/get_doctorsidedetails.php');
    return data;
  },

  async getAppointments(doctorId: number, status?: 'pending' | 'accepted' | 'rejected'): Promise<DoctorAppointmentsResponse> {
    const form = buildFormData({
      doctor_id: doctorId,
      ...(status ? { status } : {}),
    });
    const { data } = await apiClient.post<DoctorAppointmentsResponse>('/doctor_view_appointments.php', form);
    return data;
  },

  async updateAppointmentStatus(
    doctorId: number,
    appointmentId: number,
    status: 'accepted' | 'rejected'
  ): Promise<ApiMessageResponse> {
    const form = buildFormData({
      doctor_id: doctorId,
      appointment_id: appointmentId,
      status,
    });
    const { data } = await apiClient.post<ApiMessageResponse>('/update_appointment_status.php', form);
    return data;
  },

  async getPatientReports(doctorId: number, patientId: number): Promise<PatientReportsResponse> {
    const body = buildUrlEncoded({ doctor_id: doctorId, patient_id: patientId });
    const { data } = await apiClient.post<PatientReportsResponse>('/doctor_view_reports.php', body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return data;
  },

  async getPatientProgress(doctorId: number, patientId: number): Promise<DoctorProgressResponse> {
    const form = buildFormData({ doctor_id: doctorId, patient_id: patientId });
    const { data } = await apiClient.post<DoctorProgressResponse>('/doctor_view_progress.php', form);
    return data;
  },

  async getPatientCalendar(patientId: number): Promise<CycleResponse> {
    const form = buildFormData({ user_id: patientId });
    const { data } = await apiClient.post<CycleResponse>('/doctor_view_calendar.php', form);
    return data;
  },

  async uploadVideo(
    payload: { user_id: number; title: string; description: string; video: File },
    onProgress?: (pct: number) => void
  ): Promise<ApiMessageResponse> {
    const form = new FormData();
    form.append('user_id', String(payload.user_id));
    form.append('title', payload.title.trim());
    form.append('description', payload.description.trim());
    form.append('video', payload.video);

    const { data } = await apiClient.post<ApiMessageResponse>('/upload_video.php', form, {
      timeout: 120000,
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    });
    return data;
  },
};
