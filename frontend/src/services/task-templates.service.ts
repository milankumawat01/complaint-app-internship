
import api from "@/lib/api";
import type { TaskTemplate } from "@/types/task.types";

export type TaskTemplatesResponse = {
  items: TaskTemplate[];
  total: number;
  page: number;
  page_size: number;
};

export type TaskTemplateFilters = {
  page?: number;
  page_size?: number;
  search?: string;
  area_type?: string;
  is_active?: boolean;
};

export const getTaskTemplates = async (
  filters: TaskTemplateFilters = {},
) => {
  const { data } = await api.get<TaskTemplatesResponse>(
    "/admin/task-templates",
    { params: filters },
  );

  return data;
};

export const createTaskTemplate = async (
  payload: Pick<TaskTemplate, "name" | "area_type">,
) => {
  const { data } = await api.post<TaskTemplate>(
    "/admin/task-templates",
    payload,
  );

  return data;
};

export const updateTaskTemplate = async (
  id: number,
  payload: Partial<Pick<TaskTemplate, "name" | "area_type">>,
) => {
  const { data } = await api.patch<TaskTemplate>(
    `/admin/task-templates/${id}`,
    payload,
  );

  return data;
};

export const deleteTaskTemplate = async (id: number) => {
  await api.delete(`/admin/task-templates/${id}`);
};

export const updateTaskTemplateStatus = async (
  id: number,
  is_active: boolean,
) => {
  const { data } = await api.patch<TaskTemplate>(
    `/admin/task-templates/${id}/status`,
    { is_active },
  );

  return data;
};
