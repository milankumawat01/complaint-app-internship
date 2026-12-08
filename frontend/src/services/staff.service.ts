
import api from "@/lib/api";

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

// Staff Work Complaint Types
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

// Admin Staff APIs
export const getStaff = async (
  filters: StaffFilters = {},
): Promise<StaffListResponse> => {
  const response = await api.get("/admin/staff", {
    params: filters,
  });

  return response.data;
};

export const getStaffById = async (id: number): Promise<Staff> => {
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
  const response = await api.patch(`/admin/staff/${id}/status`, {
    status,
  });

  return response.data;
};

export const deleteStaff = async (id: number): Promise<void> => {
  await api.delete(`/admin/staff/${id}`);
};

export const getStaffComplaints = async (
  id: number,
  page = 1,
  pageSize = 10,
): Promise<StaffComplaintResponse> => {
  const response = await api.get(`/admin/staff/${id}/complaints`, {
    params: {
      page,
      page_size: pageSize,
    },
  });

  return response.data;
};

// Staff Work APIs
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
  const response = await api.post(`/staff/complaints/${id}/start`);

  return response.data;
};

export const completeStaffComplaint = async (
  id: number,
  otp: string,
): Promise<StaffWorkComplaint> => {
  const response = await api.post(`/staff/complaints/${id}/complete`, {
    otp,
  });

  return response.data;
};
