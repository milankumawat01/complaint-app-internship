
export type FormFieldType =
  | "text"
  | "email"
  | "number"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox"
  | "date"
  | "file";

export type FormField = {
  key: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options?: string[] | null;
};

export type Form = {
  id: number;
  name: string;
  description?: string;
  fields: FormField[];
  response_count: number;
  created_at: string;
};

export type FormResponse = {
  id: number;
  form_id: number;
  data: Record<string, unknown>;
  created_at: string;
};

export type ContactMessage = {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
};

export type FormsResponse = {
  items: Form[];
  total: number;
  page: number;
  page_size: number;
};

export type SaveFormPayload = {
  name: string;
  description?: string;
  fields: FormField[];
};
