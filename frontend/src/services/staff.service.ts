
import api from "@/lib/api";
import type {
  TaskAssignment,
  TaskAssignmentStatus,
} from "@/types/task.types";

// ==================== STAFF TYPES ====================

export type Staff = {
  id: number;
  name: string;
  age: number;
  contact: string;
  email: string;
  profession: {
    id: number;
    name: string;
  };
  status: "ACTIVE" | "INACTIVE";
  created_at: string;
};

export type StaffFilters = {
  search?: string;
  status?: "ACTIVE" | "INACTIVE";
  profession_id?: number;
  page?: number;
  page_size?: number;
};

export type StaffListResponse = {
  items: Staff[];
  total: number;
  page: number;
  page_size: number;
};

export type StaffFormData = {
  name: string;
  age: number;
  contact: string;
  email: string;
  profession_id: number;
};

export type StaffComplaint = {
  id: number;
  title?: string;
  description?: string;
  status?: string;
  created_at?: string;
};

export type StaffComplaintResponse = {
  items: StaffComplaint[];
  total: number;
  page: number;
  page_size: number;
};

// ==================== STAFF WORK COMPLAINT TYPES ====================

export type StaffWorkStatus =
  | "PENDING"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type StaffWorkComplaint = {
  id: number;
  number: string;
  name: string;
  contact: string;
  email?: string;
  block: string;
  type: {
    id: number;
    name: string;
  };
  preferred_time?: string;
  description: string;
  status: StaffWorkStatus;
  staff: {
    id: number;
    name: string;
    contact?: string;
  } | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
};

export type StaffWorkComplaintResponse = {
  items: StaffWorkComplaint[];
  total: number;
  page: number;
  page_size: number;
};

// ==================== STAFF TASK TYPES ====================

export type StaffTaskAssignment = Omit<
  TaskAssignment,
  "sub_location"
> & {
  sub_location: TaskAssignment["sub_location"] | null;
};

type FlatStaffTaskAssignment = {
  id: number;
  template_id: number;
  staff_id: number;
  location_id: number;
  sub_location_id: number | null;
  time_slot_id: number;
  date: string;
  status: string;
};

type StaffTaskApiRecord =
  | StaffTaskAssignment
  | FlatStaffTaskAssignment;

export type StaffTaskTimeSlot = {
  id: number;
  label: string;
  start_time?: string;
  end_time?: string;
};

export type StaffTaskGroup = {
  time_slot: StaffTaskTimeSlot;
  tasks: StaffTaskAssignment[];
};

export type StaffDashboardSummary = {
  total: number;
  pending: number;
  in_progress: number;
  done: number;
};

// ==================== NORMALIZE TASK RESPONSE ====================

const normalizeStaffTask = (
  record: StaffTaskApiRecord,
): StaffTaskAssignment => {
  if ("template" in record) {
    return record;
  }

  return {
    id: record.id,
    template: {
      id: record.template_id,
      name: `Template #${record.template_id}`,
      area_type: "UNKNOWN",
      is_active: true,
    },
    staff: {
      id: record.staff_id,
      name: `Staff #${record.staff_id}`,
    },
    location: {
      id: record.location_id,
      name: `Location #${record.location_id}`,
    },
    sub_location:
      record.sub_location_id === null
        ? null
        : {
            id: record.sub_location_id,
            name: `Sub-location #${record.sub_location_id}`,
          },
    time_slot: {
      id: record.time_slot_id,
      label:
        record.time_slot_id === 1
          ? "Morning"
          : `Time Slot #${record.time_slot_id}`,
    },
    date: record.date,
    status: record.status as TaskAssignmentStatus,
  };
};

// ==================== ADMIN STAFF APIs ====================

export const getStaff = async (
  filters: StaffFilters = {},
): Promise<StaffListResponse> => {
  const response = await api.get("/admin/staff", {
    params: filters,
  });

  return response.data;
};

export const getStaffById = async (
  id: number,
): Promise<Staff> => {
  const response = await api.get(`/admin/staff/${id}`);
  return response.data;
};

export const createStaff = async (
  data: StaffFormData,
): Promise<Staff> => {
  const response = await api.post("/admin/staff", data);
  return response.data;
};

export const updateStaff = async (
  id: number,
  data: StaffFormData,
): Promise<Staff> => {
  const response = await api.patch(`/admin/staff/${id}`, data);
  return response.data;
};

export const updateStaffStatus = async (
  id: number,
  status: "ACTIVE" | "INACTIVE",
): Promise<Staff> => {
  const response = await api.patch(
    `/admin/staff/${id}/status`,
    { status },
  );

  return response.data;
};

export const deleteStaff = async (
  id: number,
): Promise<void> => {
  await api.delete(`/admin/staff/${id}`);
};

export const getStaffComplaints = async (
  id: number,
  page = 1,
  pageSize = 10,
): Promise<StaffComplaintResponse> => {
  const response = await api.get(
    `/admin/staff/${id}/complaints`,
    {
      params: {
        page,
        page_size: pageSize,
      },
    },
  );

  return response.data;
};

// ==================== STAFF WORK APIs ====================

export const getStaffWorkComplaints = async (
  page = 1,
  pageSize = 20,
): Promise<StaffWorkComplaintResponse> => {
  const response = await api.get("/staff/complaints", {
    params: {
      page,
      page_size: pageSize,
    },
  });

  return response.data;
};

export const startStaffComplaint = async (
  id: number,
): Promise<StaffWorkComplaint> => {
  const response = await api.post(
    `/staff/complaints/${id}/start`,
  );

  return response.data;
};

export const completeStaffComplaint = async (
  id: number,
  otp: string,
): Promise<StaffWorkComplaint> => {
  const response = await api.post(
    `/staff/complaints/${id}/complete`,
    { otp },
  );

  return response.data;
};

// ==================== API #80: STAFF TASKS ====================

export const getStaffTasks = async (
  date?: string,
): Promise<StaffTaskGroup[]> => {
  const response = await api.get("/staff/tasks", {
    params: date ? { date } : {},
  });

  const groups = response.data as {
    time_slot: StaffTaskTimeSlot;
    tasks: StaffTaskApiRecord[];
  }[];

  return groups.map((group) => ({
    time_slot: group.time_slot,
    tasks: group.tasks.map(normalizeStaffTask),
  }));
};

// ==================== API #81: SINGLE STAFF TASK ====================

export const getStaffTaskById = async (
  id: number,
): Promise<StaffTaskAssignment> => {
  const response = await api.get(`/staff/tasks/${id}`);

  return normalizeStaffTask(
    response.data as StaffTaskApiRecord,
  );
};

// ==================== API #82: STAFF DASHBOARD SUMMARY ====================

export const getStaffDashboardSummary = async (
  date?: string,
): Promise<StaffDashboardSummary> => {
  const response = await api.get(
    "/staff/dashboard/summary",
    {
      params: date ? { date } : {},
    },
  );

  return response.data;
};
