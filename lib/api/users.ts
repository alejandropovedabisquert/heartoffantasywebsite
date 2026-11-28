import "server-only";
import { fetchApi } from "./apiClient";

const ENDPOINTBASE = "/User";

export type ApiResponse = { message?: string; success?: boolean; code?: string };

export const usersApi = {
  register: (username: string, email: string, password: string) =>
    fetchApi<ApiResponse>(`${ENDPOINTBASE}`, {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    }),
  activateUser: (token: string) =>
    fetchApi<ApiResponse>(`${ENDPOINTBASE}/activate`, {
      method: "POST",
      body: JSON.stringify({ token }),
    }),
  forgotPasswordUser: (email: string) =>
    fetchApi<ApiResponse>(`${ENDPOINTBASE}/forgot-password`, {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  resetPasswordUser: (newPassword: string, token: string) =>
    fetchApi<ApiResponse>(`${ENDPOINTBASE}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ newPassword, token }),
    }),
};
