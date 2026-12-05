
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ClipboardList,
  Search,
  RefreshCw,
  X,
} from "lucide-react";

import {
  createTaskTemplate,
  deleteTaskTemplate,
  getTaskTemplates,
  updateTaskTemplate,
  updateTaskTemplateStatus,
  type TaskTemplatesResponse,
} from "@/services/task-templates.service";
import type { TaskTemplate } from "@/types/task.types";

const PAGE_SIZE = 10;

const getErrorMessage = (error: unknown) => {
  const err = error as {
    response?: {
      status?: number;
      data?: { message?: string };
    };
  };

  if (err.response?.status === 409) {
    return "This task template is already used in task assignments and cannot be deleted.";
  }

  return (
    err.response?.data?.message ||
    "Something went wrong. Please try again."
  );
};

export default function AdminTaskTemplates() {
  const [templates, setTemplates] = useState<TaskTemplate[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState("");
  const [areaType, setAreaType] = useState("");
  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] =
    useState<TaskTemplate | null>(null);

  const [name, setName] = useState("");
  const [formAreaType, setFormAreaType] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const filters: {
        page: number;
        page_size: number;
        search?: string;
        area_type?: string;
        is_active?: boolean;
      } = {
        page,
        page_size: PAGE_SIZE,
      };

      if (search.trim()) {
        filters.search = search.trim();
      }

      if (areaType) {
        filters.area_type = areaType;
      }

      if (status !== "") {
        filters.is_active = status === "active";
      }

      const response: TaskTemplatesResponse =
        await getTaskTemplates(filters);

      setTemplates(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search, areaType, status]);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  const openAddModal = () => {
    setEditingTemplate(null);
    setName("");
    setFormAreaType("");
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (template: TaskTemplate) => {
    setEditingTemplate(template);
    setName(template.name);
    setFormAreaType(template.area_type);
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingTemplate(null);
    setFormError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setFormError("Please enter a task template name.");
      return;
    }

    if (!formAreaType.trim()) {
      setFormError("Please enter an area type.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      if (editingTemplate) {
        await updateTaskTemplate(editingTemplate.id, {
          name: name.trim(),
          area_type: formAreaType.trim(),
        });
      } else {
        await createTaskTemplate({
          name: name.trim(),
          area_type: formAreaType.trim(),
        });
      }

      setModalOpen(false);
      setEditingTemplate(null);

      if (!editingTemplate) {
        setPage(1);
      } else {
        await loadTemplates();
      }

      if (!editingTemplate) {
        await getTaskTemplates({
          page: 1,
          page_size: PAGE_SIZE,
        }).then((response) => {
          setTemplates(response.items);
          setTotal(response.total);
        });
      }
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (template: TaskTemplate) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${template.name}"?`,
    );

    if (!confirmed) return;

    setDeletingId(template.id);

    try {
      await deleteTaskTemplate(template.id);

      if (templates.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadTemplates();
      }
    } catch (err) {
      window.alert(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusToggle = async (template: TaskTemplate) => {
    setUpdatingId(template.id);

    try {
      await updateTaskTemplateStatus(
        template.id,
        !template.is_active,
      );

      await loadTemplates();
    } catch (err) {
      window.alert(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Task Templates
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage reusable task templates.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Task Template
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <ClipboardList size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Templates</p>
              <p className="text-2xl font-bold text-gray-900">
                {total}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-3 text-green-600">
              <ClipboardList size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Active on Current Page</p>
              <p className="text-2xl font-bold text-gray-900">
                {templates.filter((item) => item.is_active).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search task templates..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <input
            type="text"
            value={areaType}
            onChange={(event) => {
              setAreaType(event.target.value);
              setPage(1);
            }}
            placeholder="Filter by area type..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Task Template List
          </h2>

          <button
            onClick={() => void loadTemplates()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="m-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={() => void loadTemplates()}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">ID</th>
                <th className="px-5 py-4 font-semibold">Template Name</th>
                <th className="px-5 py-4 font-semibold">Area Type</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    Loading task templates...
                  </td>
                </tr>
              ) : templates.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    No task templates found.
                  </td>
                </tr>
              ) : (
                templates.map((template) => (
                  <tr
                    key={template.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-gray-500">
                      #{template.id}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-900">
                      {template.name}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                        {template.area_type}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => void handleStatusToggle(template)}
                        disabled={updatingId === template.id}
                        className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-50 ${
                          template.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {updatingId === template.id
                          ? "Updating..."
                          : template.is_active
                            ? "Active"
                            : "Inactive"}
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(template)}
                          title="Edit template"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => void handleDelete(template)}
                          disabled={deletingId === template.id}
                          title="Delete template"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            Showing {templates.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
            {" "}to{" "}
            {Math.min((page - 1) * PAGE_SIZE + templates.length, total)}
            {" "}of {total} templates
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1 || loading}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-gray-600">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              disabled={page >= totalPages || loading}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingTemplate ? "Edit Task Template" : "Add Task Template"}
              </h2>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Template Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter template name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Area Type <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formAreaType}
                  onChange={(event) => setFormAreaType(event.target.value)}
                  placeholder="e.g. COMMON_AREA"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingTemplate
                      ? "Update Template"
                      : "Create Template"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
