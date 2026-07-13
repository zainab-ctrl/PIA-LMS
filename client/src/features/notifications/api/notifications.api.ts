import api from "@/services/axios";

export interface NotificationItem {
  id: number;
  title: string;
  detail: string;
  createdAt: string;
}

export const getNotifications = async (role: string): Promise<NotificationItem[]> => {
  const { data } = await api.get<NotificationItem[]>("/notifications", {
    params: { role },
  });
  return data;
};
