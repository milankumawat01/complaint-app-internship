
import api from "@/lib/api";

import type {
  Complaint,
  ComplaintStatus,
  ComplaintType,
  ComplaintDetail,
} from "@/types/complaint.types";

type ApiComplaint = {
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
  status: ComplaintStatus;
  staff: {
    id: number;
    name: string;
    contact?: string;
  } | null;
  started_at: string | null;
  completed_at: string | null;
  rating: {
    stars: number;
    comment?: string;
    created_at: string;
  } | null;
  created_at: string;
};

type ApiComplaintHistory = {
  status: ComplaintStatus;
  created_at: string;
  note?: string;
};

type ApiComplaintDetail = ApiComplaint & {
  history?: ApiComplaintHistory[];
};

type ComplaintListResponse = {
  items: ApiComplaint[];
  total: number;
  page: number;
  page_size: number;
};

export type ComplaintFilters = {
  search?: string;
  status?: ComplaintStatus;
  type_id?: number;
  staff_id?: number;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
};

export type ComplaintCounts = {
  PENDING: number;
  ASSIGNED: number;
  IN_PROGRESS: number;
  COMPLETED: number;
  CANCELLED: number;
  today: number;
};

const mapComplaint = (item: ApiComplaint): Complaint => ({
  id: item.id,
  number: item.number,
  resident_name: item.name,
  resident_contact: item.contact,
  resident_email: item.email ?? "",
  block: item.block,
  type: item.type,
  preferred_time: item.preferred_time ?? "",
  description: item.description,
  status: item.status,
  staff: item.staff
    ? {
        id: item.staff.id,
        name: item.staff.name,
        contact: item.staff.contact ?? "",
      }
    : null,
  started_at: item.started_at,
  completed_at: item.completed_at,
  rating: item.rating?.stars ?? null,
  created_at: item.created_at,
});

export const getComplaints = async (
  filters: ComplaintFilters = {},
) => {
  const response = await api.get<ComplaintListResponse>(
    "/admin/complaints",
    { params: filters },
  );

  return {
    ...response.data,
    items: response.data.items.map(mapComplaint),
  };
};

export const getComplaintCounts = async (): Promise<ComplaintCounts> => {
  const response = await api.get<ComplaintCounts>(
    "/admin/complaints/counts",
  );

  return response.data;
};

export const getComplaintTypes = async (): Promise<ComplaintType[]> => {
  const response = await api.get<ComplaintType[]>(
    "/admin/complaint-types",
  );

  return response.data;
};

// Get complete complaint details
export const getComplaintById = async (
  id: number,
): Promise<ComplaintDetail> => {
  const response = await api.get<ApiComplaintDetail>(
    `/admin/complaints/${id}`,
  );

  const item = response.data;

  return {
    ...mapComplaint(item),

    history: (item.history ?? []).map((entry) => ({
      from_status: entry.status,
      to_status: entry.status,
      actor: {
        id: 0,
        name: "System",
        role: "system",
      },
      note: entry.note ?? "",
      created_at: entry.created_at,
    })),
  };
};

// Assign or re-assign staff to a complaint
export const assignComplaint = async (
  complaintId: number,
  staffId: number,
): Promise<void> => {
  await api.post(`/admin/complaints/${complaintId}/assign`, {
    staff_id: staffId,
  });
};

export type UpdateComplaintPayload = {
  type_id: number;
  block: string;
  preferred_time: string;
  description: string;
};

// Edit existing complaint
export const updateComplaint = async (
  complaintId: number,
  payload: UpdateComplaintPayload,
): Promise<void> => {
  await api.patch(`/admin/complaints/${complaintId}`, payload);
};

export type CloseComplaintStatus = "COMPLETED" | "CANCELLED";

export type CloseComplaintPayload = {
  status: CloseComplaintStatus;
  reason: string;
};

// Close or cancel complaint
export const closeComplaint = async (
  complaintId: number,
  payload: CloseComplaintPayload,
): Promise<void> => {
  await api.post(
    `/admin/complaints/${complaintId}/close`,
    payload,
  );
};

// Public complaint tracking response
export type ComplaintTrackingResponse = {
  number: string;
  status: ComplaintStatus;
  history: ApiComplaintHistory[];
};

// Track complaint using complaint number and registered mobile number
export const trackComplaint = async (
  number: string,
  mobile: string,
): Promise<ComplaintTrackingResponse> => {
  const response = await api.get<ComplaintTrackingResponse>(
    "/public/complaints/track",
    {
      params: { number, mobile },
    },
  );

  return response.data;
};

// Public complaint form payload
export type CreatePublicComplaintPayload = {
  name: string;
  contact: string;
  email?: string;
  block: string;
  type_id: number;
  preferred_time?: string;
  description: string;
};

// Get complaint types for public complaint form
export const getPublicComplaintTypes = async (): Promise<
  ComplaintType[]
> => {
  const response = await api.get<ComplaintType[]>(
    "/public/complaint-types",
  );

  return response.data;
};

// Submit a public complaint
export const createPublicComplaint = async (
  payload: CreatePublicComplaintPayload,
): Promise<{ number: string }> => {
  const response = await api.post<{ number: string }>(
    "/public/complaints",
    payload,
  );

  return response.data;
};
