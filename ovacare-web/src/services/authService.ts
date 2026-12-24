import { apiClient, buildFormData } from './apiClient';
import type { ApiMessageResponse, LoginResponse, UserRole } from '../types';

export const authService = {
  async login(payload: { email: string; password: string; role: UserRole }): Promise<LoginResponse> {
    const form = buildFormData({
      email: payload.email.trim(),
      password: payload.password,
      role: payload.role,
    });
    const { data } = await apiClient.post<LoginResponse>('/login.php', form);
    return data;
  },

  async signup(payload: {
    role: UserRole;
    full_name: string;
    email: string;
    phone: string;
    password: string;
    confirm_password: string;
  }): Promise<ApiMessageResponse> {
    const form = buildFormData({
      role: payload.role,
      full_name: payload.full_name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      password: payload.password,
      confirm_password: payload.confirm_password,
    });
    const { data } = await apiClient.post<ApiMessageResponse>('/signup.php', form);
    return data;
  },

  async resetPassword(payload: { email: string; password: string }): Promise<ApiMessageResponse> {
    const form = buildFormData({
      email: payload.email.trim(),
      password: payload.password,
    });
    const { data } = await apiClient.post<ApiMessageResponse>('/reset_password.php', form);
    return data;
  },

  async deletePatientAccount(userId: number): Promise<ApiMessageResponse> {
    const form = buildFormData({ user_id: userId });
    const { data } = await apiClient.post<ApiMessageResponse>('/delete_patient_account.php', form);
    return data;
  },
};
