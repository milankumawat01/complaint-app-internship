
import api from "@/lib/api";

export type TaskAssignmentRecord = {
  id: number;
  template_id: number;
  staff_id: number;
  location_id: number;
  sub_location_id: number | null;
  time_slot_id: number;
  date: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
};

export type CreateTaskAssignmentPayload = {
  template_id: number;
  staff_id: number;
  location_id: number;
  sub_location_id: number;
  time_slot_id: number;
  date: string;
};

export type TaskAssignmentFilters = {
  date?: string;
  from?: string;
  to?: string;
  staff_id?: number;
  location_id?: number;
  time_slot_id?: number;
  status?: string;
  page?: number;
  page_size?: number;
};

export type TaskAssignmentsResponse = {
  items: TaskAssignmentRecord[];
  total: number;
  page: number;
  page_size: number;
};

export type UpdateTaskAssignmentPayload = {
  staff_id?: number;
  time_slot_id?: number;
  date?: string;
};

// Bulk assignment payload
export type BulkTaskAssignmentPayload = {
  template_id: number;
  staff_id: number;
  time_slot_id: number;
  sub_location_ids: number[];
  from: string;
  to: string;
};

// Bulk assignment response
export type BulkTaskAssignmentResponse = {
  created: number;
  skipped_duplicates: number;
};

// Get task assignments
export const getTaskAssignments = async (
  filters: TaskAssignmentFilters = {},
): Promise<TaskAssignmentsResponse> => {
  const response = await api.get("/admin/task-assignments", {
    params: filters,
  });

  return response.data;
};

// Create single task assignment
export const createTaskAssignment = async (
  payload: CreateTaskAssignmentPayload,
): Promise<TaskAssignmentRecord> => {
  const response = await api.post(
    "/admin/task-assignments",
    payload,
  );

  return response.data;
};

// Create bulk task assignments
export const createBulkTaskAssignments = async (
  payload: BulkTaskAssignmentPayload,
): Promise<BulkTaskAssignmentResponse> => {
  const response = await api.post(
    "/admin/task-assignments/bulk",
    payload,
  );

  return response.data;
};

// Update pending task assignment
export const updateTaskAssignment = async (
  id: number,
  payload: UpdateTaskAssignmentPayload,
): Promise<TaskAssignmentRecord> => {
  const response = await api.patch(
    `/admin/task-assignments/${id}`,
    payload,
  );

  return response.data;
};

// Delete pending task assignment
export const deleteTaskAssignment = async (
  id: number,
): Promise<void> => {
  await api.delete(`/admin/task-assignments/${id}`);
};
