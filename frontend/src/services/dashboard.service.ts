
import api from "@/lib/api";

export type ComplaintStatusCounts = {
  PENDING: number;
  ASSIGNED: number;
  IN_PROGRESS: number;
  COMPLETED: number;
  CANCELLED: number;
};

export type TasksToday = {
  total: number;
  done: number;
  percent: number;
};

export type TopStaff = {
  id: number;
  name: string;
  done: number;
};

export type AdminDashboardData = {
  complaints: ComplaintStatusCounts;
  tasks_today: TasksToday;
  avg_ai_score: number;
  low_stock_count: number;
  top_staff: TopStaff[];
};

export const getAdminDashboard = async (): Promise<AdminDashboardData> => {
  const response = await api.get<AdminDashboardData>("/admin/dashboard");
  return response.data;
};
