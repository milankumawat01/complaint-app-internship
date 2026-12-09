
import api from "@/lib/api";

// Frontend-friendly assignment record.
// API ke nested response ko is format mein normalize kiya jayega.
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

// Nested objects returned by the real API.
type AssignmentEntity = {
  id: number;
  name?: string;
};

type TaskAssignmentApiRecord = {
  id: number;
  template: AssignmentEntity;
  staff: AssignmentEntity;
  location: AssignmentEntity;
  sub_location: AssignmentEntity | null;
  time_slot: {
    id: number;
    label: string;
  };
  date: string;
  status: TaskAssignmentRecord["status"];
};

// Legacy flat response returned by existing MSW handlers.
type FlatTaskAssignmentRecord = TaskAssignmentRecord;

type AssignmentApiResponse =
  | TaskAssignmentApiRecord
  | FlatTaskAssignmentRecord;

export type TaskAssignmentDetails = TaskAssignmentRecord & {
  executions: unknown[];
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

export type BulkTaskAssignmentPayload = {
  template_id: number;
  staff_id: number;
  time_slot_id: number;
  sub_location_ids: number[];
  from: string;
  to: string;
};

export type BulkTaskAssignmentResponse = {
  created: number;
  skipped_duplicates: number;
};

// Convert nested API response or legacy mock response
// into the flat format used by existing frontend pages.
const normalizeAssignment = (
  item: AssignmentApiResponse,
): TaskAssignmentRecord => {
  if ("template" in item) {
    return {
      id: item.id,
      template_id: item.template.id,
      staff_id: item.staff.id,
      location_id: item.location.id,
      sub_location_id: item.sub_location?.id ?? null,
      time_slot_id: item.time_slot.id,
      date: item.date,
      status: item.status,
    };
  }

  return item;
};

// Get task assignments
export const getTaskAssignments = async (
  filters: TaskAssignmentFilters = {},
): Promise<TaskAssignmentsResponse> => {
  const { data } = await api.get<{
    items: AssignmentApiResponse[];
    total: number;
    page: number;
    page_size: number;
  }>("/admin/task-assignments", {
    params: filters,
  });

  return {
    ...data,
    items: data.items.map(normalizeAssignment),
  };
};

// Create single task assignment
export const createTaskAssignment = async (
  payload: CreateTaskAssignmentPayload,
): Promise<TaskAssignmentRecord> => {
  const { data } = await api.post<AssignmentApiResponse>(
    "/admin/task-assignments",
    payload,
  );

  return normalizeAssignment(data);
};

// Create bulk task assignments
export const createBulkTaskAssignments = async (
  payload: BulkTaskAssignmentPayload,
): Promise<BulkTaskAssignmentResponse> => {
  const { data } = await api.post<BulkTaskAssignmentResponse>(
    "/admin/task-assignments/bulk",
    payload,
  );

  return data;
};

// Get one task assignment with its executions
export const getTaskAssignmentById = async (
  id: number,
): Promise<TaskAssignmentDetails> => {
  const { data } = await api.get<
    AssignmentApiResponse & { executions: unknown[] }
  >(`/admin/task-assignments/${id}`);

  return {
    ...normalizeAssignment(data),
    executions: data.executions ?? [],
  };
};

// Update pending task assignment
export const updateTaskAssignment = async (
  id: number,
  payload: UpdateTaskAssignmentPayload,
): Promise<TaskAssignmentRecord> => {
  const { data } = await api.patch<AssignmentApiResponse>(
    `/admin/task-assignments/${id}`,
    payload,
  );

  return normalizeAssignment(data);
};

// Delete pending task assignment
export const deleteTaskAssignment = async (
  id: number,
): Promise<void> => {
  await api.delete(`/admin/task-assignments/${id}`);
};
