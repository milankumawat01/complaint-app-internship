
import api from "@/lib/api";
import type { Resident } from "@/types/resident.types";
import type {
  Complaint,
  ComplaintStatus,
  ComplaintDetail,
  ResidentComplaintDetail,
  ComplaintType,
  Rating,
} from "@/types/complaint.types";

export type ResidentProfileUpdate = {
  name: string;
  email: string;
  block: string;
};

type ApiComplaint = {
  id: number;
  number: string;
  name: string;
  contact: string;
  email?: string;
  block: string;
  type: ComplaintType;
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
  history?: {
    status: ComplaintStatus;
    created_at: string;
    note?: string;
  }[];
};

type ResidentComplaintListResponse = {
  items: ApiComplaint[];
  total: number;
  page: number;
  page_size: number;
};

export type ResidentComplaintFilters = {
  status?: ComplaintStatus;
  page?: number;
  page_size?: number;
};

export type CreateResidentComplaintPayload = {
  name: string;
  contact: string;
  email?: string;
  block: string;
  type_id: number;
  preferred_time?: string;
  description: string;
};

const mapResidentComplaint = (item: ApiComplaint): Complaint => ({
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

export const getResidentProfile = async (): Promise<Resident> => {
  const response = await api.get("/resident/me");
  return response.data;
};

export const updateResidentProfile = async (
  data: ResidentProfileUpdate,
): Promise<Resident> => {
  const response = await api.patch("/resident/me", data);
  return response.data;
};

export const getResidentComplaints = async (
  filters: ResidentComplaintFilters = {},
) => {
  const response = await api.get<ResidentComplaintListResponse>(
    "/resident/complaints",
    { params: filters },
  );

  return {
    ...response.data,
    items: response.data.items.map(mapResidentComplaint),
  };
};

export const getResidentComplaintById = async (
  id: number,
): Promise<ResidentComplaintDetail> => {
  const response = await api.get<
    ApiComplaint & { completion_otp: string | null }
  >(`/resident/complaints/${id}`);

  const item = response.data;

  const detail: ComplaintDetail = {
    ...mapResidentComplaint(item),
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

  return {
    ...detail,
    completion_otp: item.completion_otp,
  };
};

export const rateResidentComplaint = async (
  id: number,
  stars: number,
  comment?: string,
): Promise<Rating> => {
  const response = await api.post<Rating>(
    `/resident/complaints/${id}/rating`,
    { stars, comment },
  );

  return response.data;
};

// Create a new complaint for the logged-in resident
export const createResidentComplaint = async (
  payload: CreateResidentComplaintPayload,
): Promise<{ number: string }> => {
  const response = await api.post<{ number: string }>(
    "/resident/complaints",
    payload,
  );

  return response.data;
};
