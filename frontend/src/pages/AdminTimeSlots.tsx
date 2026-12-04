
import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Clock, RefreshCw } from "lucide-react";

import {
  getTimeSlots,
  createTimeSlot,
  updateTimeSlot,
  deleteTimeSlot,
  type TimeSlot,
  type TimeSlotFormData,
} from "@/services/timeSlots.service";

import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";

type FormErrors = {
  label?: string;
  start_time?: string;
  end_time?: string;
};

const emptyForm: TimeSlotFormData = {
  label: "",
  start_time: "",
  end_time: "",
};

export default function AdminTimeSlots() {
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<TimeSlotFormData>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});

  const { showToast } = useToast();

  const loadTimeSlots = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getTimeSlots();
      setTimeSlots(data);
    } catch {
      setError("Unable to load time slots. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTimeSlots();
  }, [loadTimeSlots]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (slot: TimeSlot) => {
    setEditingId(slot.id);
    setForm({
      label: slot.label,
      start_time: slot.start_time,
      end_time: slot.end_time,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validateForm = () => {
    const nextErrors: FormErrors = {};

    if (!form.label.trim()) {
      nextErrors.label = "Please enter a time slot name.";
    }

    if (!form.start_time) {
      nextErrors.start_time = "Please select a start time.";
    }

    if (!form.end_time) {
      nextErrors.end_time = "Please select an end time.";
    }

    if (
      form.start_time &&
      form.end_time &&
      form.start_time === form.end_time
    ) {
      nextErrors.end_time = "Start and end times cannot be the same.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setSaving(true);

      if (editingId !== null) {
        await updateTimeSlot(editingId, form);
        showToast("Time slot updated successfully!", "success");
      } else {
        await createTimeSlot(form);
        showToast("Time slot created successfully!", "success");
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadTimeSlots();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (
              err as {
                response?: {
                  data?: { detail?: string };
                };
              }
            ).response?.data?.detail
          : undefined;

      showToast(
        message || "Unable to save time slot. Please try again.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      await deleteTimeSlot(deleteId);
      showToast("Time slot deleted successfully!", "success");
      setDeleteId(null);
      await loadTimeSlots();
    } catch {
      showToast("Unable to delete time slot.", "error");
    }
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    const suffix = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${suffix}`;
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Time Slots</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage working hours and time slots.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Time Slot
        </button>
      </div>

      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Clock className="text-blue-600" size={20} />
          <h2 className="font-semibold text-gray-900">
            All Time Slots ({timeSlots.length})
          </h2>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">
            Loading time slots...
          </div>
        ) : error ? (
          <div className="py-10 text-center">
            <p className="mb-4 text-sm text-red-600">{error}</p>
            <button
              onClick={() => void loadTimeSlots()}
              className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        ) : timeSlots.length === 0 ? (
          <div className="py-12 text-center">
            <Clock className="mx-auto mb-3 text-gray-400" size={36} />
            <p className="font-medium text-gray-700">No time slots found</p>
            <p className="mt-1 text-sm text-gray-500">
              Add your first time slot to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-gray-50 text-gray-600">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Start Time</th>
                  <th className="px-4 py-3 font-medium">End Time</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {timeSlots.map((slot) => (
                  <tr key={slot.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 font-medium text-gray-900">
                      {slot.label}
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {formatTime(slot.start_time)}
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {formatTime(slot.end_time)}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          slot.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {slot.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(slot)}
                          title="Edit"
                          className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => setDeleteId(slot.id)}
                          title="Delete"
                          className="rounded-md p-2 text-red-600 hover:bg-red-50"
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
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId !== null ? "Edit Time Slot" : "Add Time Slot"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Time Slot Name
            </label>
            <input
              type="text"
              value={form.label}
              onChange={(event) => {
                setForm({ ...form, label: event.target.value });
                setErrors({ ...errors, label: undefined });
              }}
              placeholder="e.g. Morning"
              className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
            />
            {errors.label && (
              <p className="mt-1 text-xs text-red-600">{errors.label}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Start Time
            </label>
            <input
              type="time"
              value={form.start_time}
              onChange={(event) => {
                setForm({ ...form, start_time: event.target.value });
                setErrors({ ...errors, start_time: undefined });
              }}
              className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
            />
            {errors.start_time && (
              <p className="mt-1 text-xs text-red-600">
                {errors.start_time}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              End Time
            </label>
            <input
              type="time"
              value={form.end_time}
              onChange={(event) => {
                setForm({ ...form, end_time: event.target.value });
                setErrors({ ...errors, end_time: undefined });
              }}
              className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
            />
            {errors.end_time && (
              <p className="mt-1 text-xs text-red-600">{errors.end_time}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId !== null ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>

      <Confirm
        isOpen={deleteId !== null}
        title="Delete Time Slot"
        message="Are you sure you want to delete this time slot?"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
