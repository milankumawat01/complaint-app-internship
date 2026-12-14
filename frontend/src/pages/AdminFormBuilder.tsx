
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  GripVertical,
  Save,
  Eye,
  Settings2,
  Type,
  Hash,
  AlignLeft,
  ChevronDown,
  Calendar,
  Upload,
  Mail,
  CircleDot,
  CheckSquare,
  FileText,
  Copy,
  Loader2,
  RefreshCw,
  Pencil,
  X,
} from "lucide-react";

import {
  createForm,
  deleteForm,
  getForms,
  updateForm,
} from "@/services/forms.service";

import type {
  Form,
  FormField,
  FormFieldType,
  SaveFormPayload,
} from "@/types/form.types";

import { useToast } from "@/components/ui/toast";

type FieldTool = {
  type: FormFieldType;
  label: string;
  description: string;
  icon: typeof Type;
};

const fieldTools: FieldTool[] = [
  {
    type: "text",
    label: "Short Text",
    description: "Single line text",
    icon: Type,
  },
  {
    type: "email",
    label: "Email",
    description: "Email address",
    icon: Mail,
  },
  {
    type: "number",
    label: "Number",
    description: "Numeric value",
    icon: Hash,
  },
  {
    type: "textarea",
    label: "Long Text",
    description: "Multi-line text",
    icon: AlignLeft,
  },
  {
    type: "select",
    label: "Dropdown",
    description: "Select an option",
    icon: ChevronDown,
  },
  {
    type: "radio",
    label: "Radio Group",
    description: "Choose one option",
    icon: CircleDot,
  },
  {
    type: "checkbox",
    label: "Checkbox",
    description: "Select multiple options",
    icon: CheckSquare,
  },
  {
    type: "date",
    label: "Date",
    description: "Date picker",
    icon: Calendar,
  },
  {
    type: "file",
    label: "File Upload",
    description: "Upload a document",
    icon: Upload,
  },
];

const createField = (type: FormFieldType): FormField => {
  const tool = fieldTools.find((item) => item.type === type);

  return {
    key: `field_${Date.now()}`,
    label: tool?.label ?? "New Field",
    type,
    required: false,
    options:
      type === "select" || type === "radio" || type === "checkbox"
        ? ["Option 1", "Option 2"]
        : null,
  };
};

const optionTypes: FormFieldType[] = ["select", "radio", "checkbox"];

function AdminFormBuilder() {
  const { showToast } = useToast();

  const [forms, setForms] = useState<Form[]>([]);
  const [formName, setFormName] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedFieldKey, setSelectedFieldKey] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"builder" | "preview">("builder");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedType, setDraggedType] = useState<FormFieldType | null>(null);

  const selectedField = useMemo(
    () => fields.find((field) => field.key === selectedFieldKey) ?? null,
    [fields, selectedFieldKey],
  );

  const loadForms = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getForms();
      setForms(response.items ?? []);
    } catch {
      showToast("Unable to load forms.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadForms();
  }, [loadForms]);

  const resetBuilder = () => {
    setEditingId(null);
    setFormName("");
    setDescription("");
    setFields([]);
    setSelectedFieldKey(null);
    setActiveTab("builder");
  };

  const addField = (type: FormFieldType) => {
    const field = createField(type);
    setFields((previous) => [...previous, field]);
    setSelectedFieldKey(field.key);
    setActiveTab("builder");
  };

  const updateField = (key: string, updates: Partial<FormField>) => {
    setFields((previous) =>
      previous.map((field) =>
        field.key === key ? { ...field, ...updates } : field,
      ),
    );
  };

  const removeField = (key: string) => {
    setFields((previous) => previous.filter((field) => field.key !== key));

    if (selectedFieldKey === key) {
      setSelectedFieldKey(null);
    }
  };

  const duplicateField = (field: FormField) => {
    const copy: FormField = {
      ...field,
      key: `${field.key}_copy_${Date.now()}`,
      label: `${field.label} Copy`,
      options: field.options ? [...field.options] : null,
    };

    setFields((previous) => [...previous, copy]);
    setSelectedFieldKey(copy.key);
  };

  const moveField = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0) return;

    setFields((previous) => {
      const next = [...previous];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const handleToolDragStart = (
    event: React.DragEvent<HTMLButtonElement>,
    type: FormFieldType,
  ) => {
    setDraggedType(type);
    setDraggedIndex(null);
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData("field-type", type);
  };

  const handleCanvasDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    const type = event.dataTransfer.getData("field-type") as FormFieldType;
    const sourceIndex = Number(event.dataTransfer.getData("field-index"));

    if (type && fieldTools.some((tool) => tool.type === type)) {
      addField(type);
    } else if (
      event.dataTransfer.getData("field-index") !== "" &&
      draggedIndex !== null &&
      Number.isInteger(sourceIndex)
    ) {
      moveField(sourceIndex, fields.length - 1);
    }

    setDraggedType(null);
    setDraggedIndex(null);
  };

  const loadFormForEditing = (form: Form) => {
    setEditingId(form.id);
    setFormName(form.name);
    setDescription(form.description ?? "");
    setFields(
      form.fields.map((field) => ({
        ...field,
        required: Boolean(field.required),
        options: field.options ? [...field.options] : null,
      })),
    );
    setSelectedFieldKey(null);
    setActiveTab("builder");
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      showToast("Please enter a form name.", "error");
      return;
    }

    if (fields.length === 0) {
      showToast("Please add at least one field.", "error");
      return;
    }

    const invalidField = fields.find(
      (field) => !field.label.trim() || !field.key.trim(),
    );

    if (invalidField) {
      showToast("Every field needs a label and a unique key.", "error");
      return;
    }

    const keys = fields.map((field) => field.key.trim());
    if (new Set(keys).size !== keys.length) {
      showToast("Field keys must be unique.", "error");
      return;
    }

    const payload: SaveFormPayload = {
      name: formName.trim(),
      description: description.trim(),
      fields: fields.map((field) => ({
        ...field,
        key: field.key.trim(),
        label: field.label.trim(),
        required: Boolean(field.required),
        options: optionTypes.includes(field.type)
          ? (field.options ?? []).filter((option) => option.trim())
          : null,
      })),
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        await updateForm(editingId, payload);
        showToast("Form updated successfully.", "success");
      } else {
        await createForm(payload);
        showToast("Form created successfully.", "success");
      }

      await loadForms();
      resetBuilder();
    } catch {
      showToast("Unable to save form. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (editingId === null) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this form?",
    );

    if (!confirmed) return;

    try {
      await deleteForm(editingId);
      showToast("Form deleted successfully.", "success");
      await loadForms();
      resetBuilder();
    } catch {
      showToast("Unable to delete form.", "error");
    }
  };

  const renderPreviewField = (field: FormField) => {
    const commonClass =
      "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none";

    return (
      <div key={field.key} className="space-y-2">
        <label className="block text-sm font-semibold text-slate-700">
          {field.label}
          {field.required && <span className="ml-1 text-red-500">*</span>}
        </label>

        {field.type === "textarea" ? (
          <textarea
            className={commonClass}
            rows={4}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            disabled
          />
        ) : field.type === "select" ? (
          <select className={commonClass} disabled defaultValue="">
            <option value="">Select an option</option>
            {(field.options ?? []).map((option, index) => (
              <option key={`${option}-${index}`}>{option}</option>
            ))}
          </select>
        ) : field.type === "radio" ? (
          <div className="space-y-2 pt-1">
            {(field.options ?? []).map((option, index) => (
              <label
                key={`${option}-${index}`}
                className="flex items-center gap-2 text-sm text-slate-600"
              >
                <input type="radio" disabled name={`preview-${field.key}`} />
                {option}
              </label>
            ))}
          </div>
        ) : field.type === "checkbox" ? (
          <div className="space-y-2 pt-1">
            {(field.options ?? []).map((option, index) => (
              <label
                key={`${option}-${index}`}
                className="flex items-center gap-2 text-sm text-slate-600"
              >
                <input type="checkbox" disabled />
                {option}
              </label>
            ))}
          </div>
        ) : (
          <input
            type={field.type}
            className={commonClass}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            disabled
          />
        )}
      </div>
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
              <FileText size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Form Builder
              </h1>
              <p className="text-sm text-slate-500">
                Create and customize dynamic forms.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={resetBuilder}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus size={17} />
            New Form
          </button>

          <button
            onClick={() => void loadForms()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : editingId ? "Update Form" : "Save Form"}
          </button>
        </div>
      </div>

      {/* Existing forms */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Saved Forms</h2>
            <p className="text-xs text-slate-500">
              Select an existing form to edit it.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {forms.length} forms
          </span>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
            <Loader2 size={17} className="animate-spin" />
            Loading forms...
          </div>
        ) : forms.length === 0 ? (
          <p className="py-3 text-sm text-slate-500">
            No saved forms yet. Create your first form below.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {forms.map((form) => (
              <button
                key={form.id}
                onClick={() => loadFormForEditing(form)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                  editingId === form.id
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                }`}
              >
                <FileText size={15} />
                {form.name}
                <span className="text-xs text-slate-400">
                  ({form.fields.length})
                </span>
                <Pencil size={13} />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Form details */}
      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Form Name <span className="text-red-500">*</span>
          </label>
          <input
            value={formName}
            onChange={(event) => setFormName(event.target.value)}
            placeholder="e.g. Resident Feedback Form"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Description
          </label>
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the purpose of this form"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </section>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("builder")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${
            activeTab === "builder"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Settings2 size={17} />
          Builder
        </button>
        <button
          onClick={() => setActiveTab("preview")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${
            activeTab === "preview"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Eye size={17} />
          Live Preview
        </button>
      </div>

      {activeTab === "builder" ? (
        <div className="grid min-w-0 gap-5 xl:grid-cols-[230px_minmax(0,1fr)_300px]">
          {/* Field toolbox */}
          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-1 font-bold text-slate-900">Field Elements</h3>
            <p className="mb-4 text-xs text-slate-500">
              Drag a field or click to add it.
            </p>

            <div className="grid grid-cols-2 gap-2 xl:grid-cols-1">
              {fieldTools.map((tool) => {
                const Icon = tool.icon;

                return (
                  <button
                    key={tool.type}
                    draggable
                    onDragStart={(event) =>
                      handleToolDragStart(event, tool.type)
                    }
                    onDragEnd={() => setDraggedType(null)}
                    onClick={() => addField(tool.type)}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-left transition hover:border-blue-400 hover:bg-blue-50"
                  >
                    <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                      <Icon size={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-800">
                        {tool.label}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {tool.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Builder canvas */}
          <section
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleCanvasDrop}
            className={`min-h-[520px] rounded-xl border-2 border-dashed bg-slate-50 p-4 transition ${
              draggedType
                ? "border-blue-400 bg-blue-50"
                : "border-slate-300"
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">Form Canvas</h3>
                <p className="text-xs text-slate-500">
                  {fields.length} fields added
                </p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 shadow-sm">
                Drag to reorder
              </span>
            </div>

            {fields.length === 0 ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-5 text-center">
                <div className="rounded-2xl bg-blue-50 p-4 text-blue-600">
                  <Plus size={30} />
                </div>
                <h4 className="mt-4 font-semibold text-slate-800">
                  Start building your form
                </h4>
                <p className="mt-1 max-w-xs text-sm text-slate-500">
                  Drag fields from the left panel or click on a field element
                  to add it here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div
                    key={field.key}
                    draggable
                    onDragStart={(event) => {
                      setDraggedIndex(index);
                      setDraggedType(null);
                      event.dataTransfer.setData(
                        "field-index",
                        String(index),
                      );
                      event.dataTransfer.effectAllowed = "move";
                    }}
                    onDragEnd={() => setDraggedIndex(null)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      event.stopPropagation();

                      const from = Number(
                        event.dataTransfer.getData("field-index"),
                      );

                      if (
                        event.dataTransfer.getData("field-index") !== "" &&
                        Number.isInteger(from)
                      ) {
                        moveField(from, index);
                      }

                      setDraggedIndex(null);
                    }}
                    onClick={() => setSelectedFieldKey(field.key)}
                    className={`group cursor-pointer rounded-xl border bg-white p-4 shadow-sm transition ${
                      selectedFieldKey === field.key
                        ? "border-blue-500 ring-2 ring-blue-100"
                        : "border-slate-200 hover:border-blue-300"
                    } ${draggedIndex === index ? "opacity-40" : ""}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="cursor-grab pt-1 text-slate-400 active:cursor-grabbing">
                        <GripVertical size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-800">
                            {field.label || "Untitled Field"}
                          </span>
                          {field.required && (
                            <span className="text-xs font-semibold text-red-500">
                              Required *
                            </span>
                          )}
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                            {field.type}
                          </span>
                        </div>

                        <div className="mt-3">
                          {field.type === "textarea" ? (
                            <div className="h-16 rounded-lg border border-slate-200 bg-slate-50" />
                          ) : field.type === "select" ? (
                            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-400">
                              Select an option
                              <ChevronDown size={16} />
                            </div>
                          ) : field.type === "radio" ||
                            field.type === "checkbox" ? (
                            <div className="flex flex-wrap gap-3">
                              {(field.options ?? []).map((option, i) => (
                                <span
                                  key={`${option}-${i}`}
                                  className="text-xs text-slate-500"
                                >
                                  {option}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-400">
                              {field.type === "file"
                                ? "Choose file"
                                : `Enter ${field.label.toLowerCase()}`}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <button
                          type="button"
                          title="Duplicate field"
                          onClick={(event) => {
                            event.stopPropagation();
                            duplicateField(field);
                          }}
                          className="rounded-md p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          type="button"
                          title="Delete field"
                          onClick={(event) => {
                            event.stopPropagation();
                            removeField(field.key);
                          }}
                          className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Field settings */}
          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-1 font-bold text-slate-900">Field Settings</h3>
            <p className="mb-4 text-xs text-slate-500">
              Configure the selected field.
            </p>

            {!selectedField ? (
              <div className="rounded-lg bg-slate-50 px-4 py-8 text-center">
                <Settings2 className="mx-auto text-slate-300" size={28} />
                <p className="mt-2 text-sm text-slate-500">
                  Select a field on the canvas to edit its settings.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Field Label
                  </label>
                  <input
                    value={selectedField.label}
                    onChange={(event) =>
                      updateField(selectedField.key, {
                        label: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Field Key
                  </label>
                  <input
                    value={selectedField.key}
                    onChange={(event) =>
                      updateField(selectedField.key, {
                        key: event.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9_]/g, "_"),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    Unique identifier for submitted data.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Field Type
                  </label>
                  <select
                    value={selectedField.type}
                    onChange={(event) => {
                      const type = event.target.value as FormFieldType;
                      updateField(selectedField.key, {
                        type,
                        options: optionTypes.includes(type)
                          ? ["Option 1", "Option 2"]
                          : null,
                      });
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    {fieldTools.map((tool) => (
                      <option key={tool.type} value={tool.type}>
                        {tool.label}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-lg bg-slate-50 p-3">
                  <span>
                    <span className="block text-sm font-semibold text-slate-700">
                      Required Field
                    </span>
                    <span className="text-xs text-slate-500">
                      User must fill this field.
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={selectedField.required}
                    onChange={(event) =>
                      updateField(selectedField.key, {
                        required: event.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>

                {optionTypes.includes(selectedField.type) && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Options
                    </label>
                    <div className="space-y-2">
                      {(selectedField.options ?? []).map((option, index) => (
                        <div
                          key={`${selectedField.key}-${index}`}
                          className="flex items-center gap-2"
                        >
                          <input
                            value={option}
                            onChange={(event) => {
                              const next = [
                                ...(selectedField.options ?? []),
                              ];
                              next[index] = event.target.value;
                              updateField(selectedField.key, {
                                options: next,
                              });
                            }}
                            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateField(selectedField.key, {
                                options: (selectedField.options ?? []).filter(
                                  (_, i) => i !== index,
                                ),
                              })
                            }
                            className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(selectedField.key, {
                          options: [
                            ...(selectedField.options ?? []),
                            `Option ${(selectedField.options?.length ?? 0) + 1}`,
                          ],
                        })
                      }
                      className="mt-2 flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <Plus size={15} />
                      Add Option
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => removeField(selectedField.key)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Remove Field
                </button>
              </div>
            )}
          </aside>
        </div>
      ) : (
        /* Live Preview */
        <section className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7 border-b border-slate-100 pb-5">
            <div className="mb-3 inline-flex rounded-lg bg-blue-50 p-2 text-blue-600">
              <FileText size={22} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {formName || "Untitled Form"}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {description || "Form description will appear here."}
            </p>
          </div>

          {fields.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
              No fields added yet. Go to Builder to add fields.
            </div>
          ) : (
            <div className="space-y-6">
              {fields.map(renderPreviewField)}
              <button
                type="button"
                disabled
                className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white opacity-80"
              >
                Submit Form
              </button>
              <p className="text-center text-xs text-slate-400">
                Preview only — form submission is not enabled here.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Footer */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="text-sm text-slate-500">
          {editingId !== null
            ? `Editing form #${editingId}`
            : "Creating a new form"}
          <span className="mx-2">•</span>
          {fields.length} fields
        </div>

        <div className="flex flex-wrap gap-2">
          {editingId !== null && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete Form
            </button>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Saving..." : editingId ? "Update Form" : "Save Form"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminFormBuilder;
