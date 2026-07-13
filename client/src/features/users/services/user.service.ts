import api from "@/services/axios";
import type { User } from "../types";
import type { UserFormData } from "../schema";

export const getUsers = async (): Promise<User[]> => {
  const { data } = await api.get("/users");
  return data;
};

export const getUserById = async (id: number) => {
  const { data } = await api.get(`/users/${id}`);
  return data;
};

export const createUser = async (user: UserFormData) => {
  const { data } = await api.post("/users", user);
  return data;
};

export const updateUser = async (
  id: number,
  user: UserFormData
) => {
  const { data } = await api.put(`/users/${id}`, user);
  return data;
};

export const deleteUser = async (id: number) => {
  const { data } = await api.delete(`/users/${id}`);
  return data;
};