
import api from "@/lib/api";

export type DailyTaskStats = {
  date: string;
  total: number;
  completed: number;
  rejected: number;
  avg_score: number;
};

export type TaskDashboardResponse = {
  days: DailyTaskStats[];
};

export const getTaskDashboard = async (): Promise<TaskDashboardResponse> => {
  const response = await api.get<TaskDashboardResponse>(
    "/admin/task-executions/dashboard",
  );

  return response.data;
};
