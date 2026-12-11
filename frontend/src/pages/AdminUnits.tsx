
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Ruler,
  RefreshCw,
} from "lucide-react";

import {
  getUnits,
  createUnit,
  updateUnit,
  deleteUnit,
  type UnitFormData,
} from "@/services/units.service";

import type { Unit } from "@/types/inventory.types";

import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";

type FormErrors = {
  name?: string;
  short_name?: string;
};

const emptyForm: UnitFormData = {
  name: "",
  short_name: "",
};

export default function AdminUnits() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [form, setForm] = useState<UnitFormData>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});

  const { showToast } = useToast();

  const loadUnits = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getUnits();
      setUnits(data);
    } catch {
      setError("Unable to load units. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUnits();
  }, [loadUnits]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (unit: Unit) => {
    setEditingId(unit.id);
    setForm({
      name: unit.name,
      short_name: unit.short_name,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validateForm = () => {
    const nextErrors: FormErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Please enter a unit name.";
    }

    if (!form.short_name.trim()) {
      nextErrors.short_name = "Please enter a short name.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const getErrorMessage = (err: unknown): string | undefined => {
    if (
      typeof err === "object" &&
      err !== null &&
      "response" in err
    ) {
      const response = (
        err as {
          response?: {
            data?: {
              detail?: string;
            };
          };
        }
      ).response;

      return response?.data?.detail;
    }

    return undefined;
  };

  const handleSave = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (saving || !validateForm()) return;

    const payload: UnitFormData = {
      name: form.name.trim(),
      short_name: form.short_name.trim(),
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        await updateUnit(editingId, payload);
        showToast("Unit updated successfully!", "success");
      } else {
        await createUnit(payload);
        showToast("Unit created successfully!", "success");
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadUnits();
    } catch (err: unknown) {
      showToast(
        getErrorMessage(err) ||
          "Unable to save unit. Please try again.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null || deleting) return;

    const id = deleteId;

    try {
      setDeleting(true);

      await deleteUnit(id);

      setDeleteId(null);
      showToast("Unit deleted successfully!", "success");

      await loadUnits();
    } catch (err: unknown) {
      showToast(
        getErrorMessage(err) ||
          "Unable to delete unit. It may be in use.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full space-y-5 p-4 sm:space-y-6 sm:p-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Units
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage measurement units used for inventory products.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Unit
        </button>
      </div>

      {/* Units Section */}
      <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <Ruler className="text-blue-600" size={20} />

          <h2 className="font-semibold text-gray-900">
            All Units
          </h2>

          {!loading && !error && (
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
              {units.length}
            </span>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12">
            <RefreshCw
              size={25}
              className="animate-spin text-blue-600"
            />

            <p className="text-sm text-gray-500">
              Loading units...
            </p>
          </div>
        ) : error ? (
          /* Error State */
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <p className="mb-4 text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void loadUnits()}
              className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        ) : units.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Ruler
              size={38}
              className="mb-3 text-gray-400"
            />

            <p className="font-medium text-gray-700">
              No units found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Add your first unit to get started.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus size={16} />
              Add Unit
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-gray-50 text-gray-600">
                    <th className="px-4 py-3 font-medium">
                      ID
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Unit Name
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Short Name
                    </th>

                    <th className="px-4 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {units.map((unit) => (
                    <tr
                      key={unit.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-4 py-4 text-gray-500">
                        #{unit.id}
                      </td>

                      <td className="px-4 py-4 font-medium text-gray-900">
                        {unit.name}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        <span className="rounded-md bg-gray-100 px-3 py-1 font-medium">
                          {unit.short_name}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(unit)}
                            disabled={deleting}
                            title="Edit unit"
                            aria-label={`Edit ${unit.name}`}
                            className="rounded-md p-2 text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteId(unit.id)}
                            disabled={deleting}
                            title="Delete unit"
                            aria-label={`Delete ${unit.name}`}
                            className="rounded-md p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {units.map((unit) => (
                <div
                  key={unit.id}
                  className="rounded-lg border p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-gray-900">
                        {unit.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Unit ID: #{unit.id}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-md bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700">
                      {unit.short_name}
                    </span>
                  </div>

                  <div className="mt-4 flex gap-2 border-t pt-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(unit)}
                      disabled={deleting}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteId(unit.id)}
                      disabled={deleting}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (!saving) setModalOpen(false);
        }}
        title={editingId !== null ? "Edit Unit" : "Add Unit"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label
              htmlFor="unit-name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Unit Name
            </label>

            <input
              id="unit-name"
              type="text"
              value={form.name}
              disabled={saving}
              required
              onChange={(event) => {
                setForm({
                  ...form,
                  name: event.target.value,
                });

                setErrors({
                  ...errors,
                  name: undefined,
                });
              }}
              placeholder="e.g. Litre"
              className="w-full rounded-lg border px-3 py-2.5 outline-none transition focus:border-blue-500 disabled:bg-gray-100"
            />

            {errors.name && (
              <p className="mt-1 text-xs text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="unit-short-name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Short Name
            </label>

            <input
              id="unit-short-name"
              type="text"
              value={form.short_name}
              disabled={saving}
              required
              onChange={(event) => {
                setForm({
                  ...form,
                  short_name: event.target.value,
                });

                setErrors({
                  ...errors,
                  short_name: undefined,
                });
              }}
              placeholder="e.g. L"
              className="w-full rounded-lg border px-3 py-2.5 outline-none transition focus:border-blue-500 disabled:bg-gray-100"
            />

            {errors.short_name && (
              <p className="mt-1 text-xs text-red-600">
                {errors.short_name}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Unit"
                  : "Create Unit"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Confirm
        isOpen={deleteId !== null}
        title="Delete Unit"
        message="Are you sure you want to delete this unit? Units used by products cannot be deleted."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteId(null);
        }}
      />
    </div>
  );
}
