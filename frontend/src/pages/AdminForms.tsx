
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Eye,
  Loader2,
  ClipboardList,
  MessageSquare,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { deleteForm, getForms } from "@/services/forms.service";
import type { Form } from "@/types/form.types";
import { useToast } from "@/components/ui/toast";

const PAGE_SIZE = 10;

function formatDate(value: string): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AdminForms() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [forms, setForms] = useState<Form[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const loadForms = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getForms(page, PAGE_SIZE, search);

      setForms(response.items ?? []);
      setTotal(response.total ?? 0);
    } catch {
      setError("Unable to load forms. Please try again.");
      showToast("Unable to load forms.", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, showToast]);

  useEffect(() => {
    void loadForms();
  }, [loadForms]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleDelete = async (form: Form) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${form.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(form.id);
      await deleteForm(form.id);

      showToast("Form deleted successfully.", "success");

      if (forms.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadForms();
      }
    } catch {
      showToast("Unable to delete form. Please try again.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const openBuilder = () => {
    navigate("/admin/forms/builder", {
      state: { createNew: true },
    });
  };

  const editForm = (form: Form) => {
    navigate("/admin/forms/builder", {
      state: { editFormId: form.id },
    });
  };

  const viewResponses = (form: Form) => {
    navigate(`/admin/forms/${form.id}/responses`);
  };

  return (
    <div className="w-full max-w-none space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <FileText size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">Forms</h1>
            <p className="mt-1 text-sm text-slate-500">
              Create, manage and track your dynamic forms.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadForms()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openBuilder}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={17} />
            Create Form
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total Forms</p>
            <FileText className="text-blue-600" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">{total}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total Fields</p>
            <ClipboardList className="text-violet-600" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {forms.reduce((sum, form) => sum + (form.fields?.length ?? 0), 0)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Across the current page</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Total Responses</p>
            <MessageSquare className="text-emerald-600" size={21} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {forms.reduce(
              (sum, form) => sum + (form.response_count ?? 0),
              0,
            )}
          </p>
          <p className="mt-1 text-xs text-slate-400">Across the current page</p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">All Forms</h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage your saved forms and their responses.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search forms..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 size={19} className="animate-spin" />
            Loading forms...
          </div>
        ) : error ? (
          <div className="flex min-h-56 flex-col items-center justify-center px-4 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadForms()}
              className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Try Again
            </button>
          </div>
        ) : forms.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-500">
              <FileText size={30} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              {search ? "No matching forms found" : "No forms created yet"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {search
                ? "Try another search term."
                : "Create your first form to start collecting responses."}
            </p>
            {!search && (
              <button
                type="button"
                onClick={openBuilder}
                className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={16} />
                Create Form
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Form</th>
                    <th className="px-5 py-3 font-semibold">Fields</th>
                    <th className="px-5 py-3 font-semibold">Responses</th>
                    <th className="px-5 py-3 font-semibold">Created</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {forms.map((form) => (
                    <tr key={form.id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-3">
                          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                            <FileText size={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800">
                              {form.name}
                            </p>
                            <p className="mt-1 max-w-md truncate text-xs text-slate-500">
                              {form.description || "No description"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Form #{form.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                          <ClipboardList size={13} />
                          {form.fields?.length ?? 0} fields
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          <MessageSquare size={13} />
                          {form.response_count ?? 0}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={15} className="text-slate-400" />
                          {formatDate(form.created_at)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            title="Preview form"
                            onClick={() =>
                              window.open(
                                `/form/${form.id}`,
                                "_blank",
                                "noopener,noreferrer",
                              )
                            }
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="View responses"
                            onClick={() => viewResponses(form)}
                            className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                          >
                            <MessageSquare size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit form"
                            onClick={() => editForm(form)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete form"
                            disabled={deletingId === form.id}
                            onClick={() => void handleDelete(form)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === form.id ? (
                              <Loader2 size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, total)} of {total} forms
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="min-w-20 text-center text-sm font-medium text-slate-700">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default AdminForms;
