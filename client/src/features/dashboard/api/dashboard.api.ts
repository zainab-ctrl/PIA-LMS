import api from "@/services/axios";

export interface DashboardStat {
  label: string;
  value: string;
  change: string;
}

export interface DashboardItem {
  title: string;
  detail: string;
}

export interface DashboardQuickAction {
  label: string;
  path: string;
}

export interface DashboardData {
  role: string;
  welcome: string;
  stats: DashboardStat[];
  upcoming: DashboardItem[];
  activities: DashboardItem[];
  quickActions: DashboardQuickAction[];
}

export const getDashboardData = async (): Promise<DashboardData> => {
  const res = await api.get("/dashboard");
  return res.data;
};
