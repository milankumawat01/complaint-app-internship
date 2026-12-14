
import api from "@/lib/api";
import type {
  Form,
  FormField,
  FormsResponse,
  FormResponse,
  SaveFormPayload,
} from "@/types/form.types";

export type PublicForm = {
  id: number;
  name: string;
  description?: string;
  fields: FormField[];
};

export const getForms = async (
  page = 1,
  pageSize = 100,
): Promise<FormsResponse> => {
  const response = await api.get("/admin/forms", {
    params: {
      page,
      page_size: pageSize,
    },
  });

  return response.data;
};

export const getFormById = async (id: number): Promise<Form> => {
  const response = await api.get(`/admin/forms/${id}`);
  return response.data;
};

export const createForm = async (
  payload: SaveFormPayload,
): Promise<Form> => {
  const response = await api.post("/admin/forms", payload);
  return response.data;
};

export const updateForm = async (
  id: number,
  payload: Partial<SaveFormPayload>,
): Promise<Form> => {
  const response = await api.patch(`/admin/forms/${id}`, payload);
  return response.data;
};

export const deleteForm = async (id: number): Promise<void> => {
  await api.delete(`/admin/forms/${id}`);
};

// Get a form for public viewing
export const getPublicForm = async (
  id: number,
): Promise<PublicForm> => {
  const response = await api.get(`/public/forms/${id}`);
  return response.data;
};

// Submit a public form response
export const submitPublicForm = async (
  id: number,
  data: Record<string, unknown>,
): Promise<FormResponse> => {
  const response = await api.post(`/public/forms/${id}/responses`, {
    data,
  });

  return response.data;
};
