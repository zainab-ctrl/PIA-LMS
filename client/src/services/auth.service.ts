import api from "./axios";
import type { ForgotPasswordForm, LoginForm, ResetPasswordForm } from "@/features/auth/schema";

export const login = async (data: LoginForm) => {
  const res = await api.post("/auth/login", data);
  return res.data;
};

export const getProfile = async () => {
  const res = await api.get("/auth/profile");
  return res.data;
};

export const updateProfile = async (data: { address: string; contactNumber: string }) => {
  const res = await api.put("/auth/profile", data);
  return res.data;
};

export const changePassword = async (data: { currentPassword: string; newPassword: string }) => {
  const res = await api.post("/auth/change-password", data);
  return res.data;
};

export const adminResetPassword = async (data: { email: string; password: string }) => {
  const res = await api.post("/auth/admin-reset-password", data);
  return res.data;
};

export const sendPasswordResetLink = async (data: ForgotPasswordForm) => {
  const res = await api.post("/auth/forgot-password", data);
  return res.data;
};

export const resetPassword = async (token: string, data: ResetPasswordForm) => {
  const res = await api.post(`/auth/reset-password/${token}`, data);
  return res.data;
};

export const logout = async () => {
  await api.post("/auth/logout");
};