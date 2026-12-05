
import api from "@/lib/api";
import type { ComplaintType } from "@/types/admin.types";

export const getComplaintTypes = async () => {
  const { data } = await api.get<ComplaintType[]>("/admin/complaint-types");
  return data;
};

export const createComplaintType = async (name: string) => {
  const { data } = await api.post<ComplaintType>("/admin/complaint-types", {
    name,
  });
  return data;
};

export const updateComplaintType = async (
  id: number,
  name: string,
) => {
  const { data } = await api.patch<ComplaintType>(
    `/admin/complaint-types/${id}`,
    { name },
  );
  return data;
};

export const deleteComplaintType = async (id: number) => {
  await api.delete(`/admin/complaint-types/${id}`);
};
