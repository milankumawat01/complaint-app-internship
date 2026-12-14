
import api from "@/lib/api";
import type {
  Form,
  FormsResponse,
  SaveFormPayload,
} from "@/types/form.types";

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
