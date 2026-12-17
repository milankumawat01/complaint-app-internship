
import api from "@/lib/api";
import type {
  Form,
  FormField,
  FormsResponse,
  FormResponse,
  ContactMessage,
  SaveFormPayload,
} from "@/types/form.types";

export type PublicForm = {
  id: number;
  name: string;
  description?: string;
  fields: FormField[];
};

export type FormsFilters = {
  page?: number;
  page_size?: number;
  search?: string;
};

export type FileResponse = {
  key: string;
  message: string;
};

export type ContactMessagePayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

// Get all admin forms
export const getForms = async (
  page = 1,
  pageSize = 10,
  search = "",
): Promise<FormsResponse> => {
  const response = await api.get("/admin/forms", {
    params: {
      page,
      page_size: pageSize,
      ...(search.trim() ? { search: search.trim() } : {}),
    },
  });

  return response.data;
};

// Get form by ID
export const getFormById = async (id: number): Promise<Form> => {
  const response = await api.get(`/admin/forms/${id}`);
  return response.data;
};

// Create form
export const createForm = async (
  payload: SaveFormPayload,
): Promise<Form> => {
  const response = await api.post("/admin/forms", payload);
  return response.data;
};

// Update form
export const updateForm = async (
  id: number,
  payload: Partial<SaveFormPayload>,
): Promise<Form> => {
  const response = await api.patch(`/admin/forms/${id}`, payload);
  return response.data;
};

// Delete form
export const deleteForm = async (id: number): Promise<void> => {
  await api.delete(`/admin/forms/${id}`);
};

// Get form responses
export const getFormResponses = async (
  id: number,
  page = 1,
  pageSize = 10,
): Promise<{
  items: FormResponse[];
  total: number;
  page: number;
  page_size: number;
}> => {
  const response = await api.get(`/admin/forms/${id}/responses`, {
    params: { page, page_size: pageSize },
  });

  return response.data;
};

// Get public form
export const getPublicForm = async (
  id: number,
): Promise<PublicForm> => {
  const response = await api.get(`/public/forms/${id}`);
  return response.data;
};

// Submit public form response
export const submitPublicForm = async (
  id: number,
  data: Record<string, unknown>,
): Promise<FormResponse> => {
  const response = await api.post(`/public/forms/${id}/responses`, {
    data,
  });

  return response.data;
};

// Get admin contact messages
export const getContactMessages = async (
  page = 1,
  pageSize = 10,
  search = "",
): Promise<{
  items: ContactMessage[];
  total: number;
  page: number;
  page_size: number;
}> => {
  const response = await api.get("/admin/contact-messages", {
    params: {
      page,
      page_size: pageSize,
      ...(search.trim() ? { search: search.trim() } : {}),
    },
  });

  return response.data;
};

// F62 - Get File
export const getFile = async (key: string): Promise<FileResponse> => {
  const response = await api.get(`/files/${encodeURIComponent(key)}`);
  return response.data;
};

// F73 - Send Public Contact Message
export const sendContactMessage = async (
  payload: ContactMessagePayload,
): Promise<{ ok: boolean }> => {
  const response = await api.post("/public/contact", payload);
  return response.data;
};
