import api from "@/lib/api";
import type { TaskExecution } from "@/types/execution.types";

export type ExecutionFilters = {
  search?: string;
  status?: string;
  staff_id?: number;
  from?: string;
  to?: string;
  min_score?: number;
  max_score?: number;
  page?: number;
  page_size?: number;
};

export type ExecutionListResponse = {
  items: TaskExecution[];
  total: number;
  page: number;
  page_size: number;
};

export const getTaskExecutions = async (
  filters: ExecutionFilters = {},
): Promise<ExecutionListResponse> => {
  const response = await api.get("/admin/task-executions", {
    params: filters,
  });

  return response.data;
};

export const getTaskExecution = async (
  id: number,
): Promise<TaskExecution> => {
  const response = await api.get(`/admin/task-executions/${id}`);

  return response.data;
};