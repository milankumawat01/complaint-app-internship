
import api from "@/lib/api";

import type {
  TaskExecution,
  TaskImage,
  TaskImageType,
} from "@/types/execution.types";

import type { StaffTaskAssignment } from "@/services/staff.service";

// ==================== EXECUTION FILTERS ====================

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

// ==================== EXECUTION RESPONSES ====================

export type ExecutionListResponse = {
  items: TaskExecution[];
  total: number;
  page: number;
  page_size: number;
};

// Staff execution response
export type StaffTaskExecution = {
  id: number;

  assignment: {
    id: number;
    date?: string;

    template?: {
      id: number;
      name: string;
    };

    location?: {
      id: number;
      name: string;
    };

    sub_location?: {
      id: number;
      name: string;
    } | null;

    time_slot?: {
      id: number;
      label: string;
    };

    status?: string;
  };

  staff?: {
    id: number;
    name: string;
  };

  status: string;
  started_at: string | null;
  completed_at: string | null;
  images: TaskImage[];
  ai: TaskExecution["ai"];
};

// ==================== IMAGE UPLOAD ====================

export type UploadExecutionImagePayload = {
  file: File;
  type: TaskImageType;
  latitude?: number;
  longitude?: number;
};

// ==================== ADMIN: LIST EXECUTIONS ====================

export const getTaskExecutions = async (
  filters: ExecutionFilters = {},
): Promise<ExecutionListResponse> => {
  const response = await api.get(
    "/admin/task-executions",
    {
      params: filters,
    },
  );

  return response.data;
};

// ==================== ADMIN: EXECUTION DETAILS ====================

export const getTaskExecution = async (
  id: number,
): Promise<TaskExecution> => {
  const response = await api.get(
    `/admin/task-executions/${id}`,
  );

  return response.data;
};

// ==================== ADMIN: APPROVE EXECUTION ====================

export const approveTaskExecution = async (
  id: number,
): Promise<TaskExecution> => {
  const response = await api.post(
    `/admin/task-executions/${id}/approve`,
  );

  return response.data;
};

// ==================== ADMIN: REOPEN EXECUTION ====================

export const reopenTaskExecution = async (
  id: number,
  reason: string,
): Promise<TaskExecution> => {
  const response = await api.post(
    `/admin/task-executions/${id}/reopen`,
    {
      reason,
    },
  );

  return response.data;
};

// ==================== ADMIN: RESCORE EXECUTION ====================

export const rescoreTaskExecution = async (
  id: number,
): Promise<TaskExecution> => {
  const response = await api.post(
    `/admin/task-executions/${id}/rescore`,
  );

  return response.data;
};

// ==================== STAFF: START EXECUTION ====================

export const startTaskExecution = async (
  task: StaffTaskAssignment,
): Promise<StaffTaskExecution> => {
  const response = await api.post(
    "/staff/task-executions/start",
    {
      assignment_id: task.id,

      assignment: {
        id: task.id,
        date: task.date,
        template: task.template,
        location: task.location,
        sub_location: task.sub_location,
        time_slot: task.time_slot,
        status: task.status,
      },

      staff: task.staff,
    },
  );

  return response.data;
};

// ==================== STAFF: UPLOAD BEFORE/AFTER PHOTO ====================

export const uploadTaskExecutionImage = async (
  executionId: number,
  payload: UploadExecutionImagePayload,
): Promise<TaskImage> => {
  const formData = new FormData();

  formData.append("file", payload.file);
  formData.append("type", payload.type);

  formData.append(
    "latitude",
    String(payload.latitude ?? 26.9125),
  );

  formData.append(
    "longitude",
    String(payload.longitude ?? 75.7871),
  );

  const response = await api.post(
    `/staff/task-executions/${executionId}/images`,
    formData,
  );

  return response.data;
};

// ==================== STAFF: COMPLETE EXECUTION ====================

export const completeTaskExecution = async (
  executionId: number,
): Promise<StaffTaskExecution> => {
  const response = await api.post(
    `/staff/task-executions/${executionId}/complete`,
  );

  return response.data;
};

// ==================== STAFF: GET EXECUTION DETAILS ====================

export const getStaffTaskExecution = async (
  executionId: number,
): Promise<StaffTaskExecution> => {
  const response = await api.get(
    `/staff/task-executions/${executionId}`,
  );

  return response.data;
};
