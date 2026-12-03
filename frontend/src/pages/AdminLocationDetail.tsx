
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Plus, Pencil, Trash2 } from "lucide-react";

import {
  getLocationById,
  type Location,
} from "@/services/locations.service";

import {
  getSubLocations,
  createSubLocation,
  updateSubLocation,
  deleteSubLocation,
  type SubLocation,
  type SubLocationFormData,
} from "@/services/subLocations.service";

import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";

function AdminLocationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [location, setLocation] = useState<Location | null>(null);
  const [subLocations, setSubLocations] = useState<SubLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SubLocation | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    floor: "",
    block: "",
    area_type: "common",
  });

  const loadDetails = useCallback(async () => {
    if (!id || !Number.isFinite(Number(id))) {
      setLoading(false);
      setError(true);
      return;
    }

    try {
      setLoading(true);
      setError(false);

      const locationId = Number(id);

      const [locationData, subLocationData] = await Promise.all([
        getLocationById(locationId),
        getSubLocations(locationId),
      ]);

      setLocation(locationData);
      setSubLocations(subLocationData.items);
    } catch {
      setError(true);
      showToast("Unable to load location details.", "error");
    } finally {
      setLoading(false);
    }
  }, [id, retryCount, showToast]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetails();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadDetails]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      name: "",
      floor: "",
      block: "",
      area_type: "common",
    });
    setModalOpen(true);
  };

  const openEditModal = (item: SubLocation) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      floor: item.floor || "",
      block: item.block || "",
      area_type: item.area_type,
    });
    setModalOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!location || !form.name.trim()) {
      showToast("Please enter sub-location name.", "error");
      return;
    }

    const data: SubLocationFormData = {
      location_id: location.id,
      name: form.name.trim(),
      floor: form.floor.trim() || undefined,
      block: form.block.trim() || undefined,
      area_type: form.area_type,
    };

    try {
      setSaving(true);

      if (editingItem) {
        await updateSubLocation(editingItem.id, data);
        showToast("Sub-location updated successfully!", "success");
      } else {
        await createSubLocation(data);
        showToast("Sub-location created successfully!", "success");
      }

      setModalOpen(false);
      await loadDetails();
    } catch {
      showToast("Unable to save sub-location.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;

    try {
      await deleteSubLocation(deleteId);
      showToast("Sub-location deleted successfully!", "success");
      setDeleteId(null);
      await loadDetails();
    } catch {
      showToast("Unable to delete sub-location.", "error");
      setDeleteId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        message="Unable to load location details."
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  if (!location) {
    return <EmptyState title="Location not found" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate("/admin/locations")}
          className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Locations
        </button>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {location.name}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Location details and sub-locations
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            Add Sub-location
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-lg border bg-white p-5 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <MapPin className="text-blue-600" />
          <div>
            <p className="text-xs text-gray-500">Latitude</p>
            <p className="font-medium">{location.latitude}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <MapPin className="text-blue-600" />
          <div>
            <p className="text-xs text-gray-500">Longitude</p>
            <p className="font-medium">{location.longitude}</p>
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-500">Status</p>
          <span
            className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${
              location.is_active
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {location.is_active ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border bg-white">
        <div className="border-b px-5 py-4">
          <h2 className="font-semibold text-gray-900">Sub-locations</h2>
          <p className="mt-1 text-sm text-gray-500">
            {subLocations.length} sub-locations found
          </p>
        </div>

        {subLocations.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No sub-locations found"
              message="Add a sub-location to this location."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Floor</th>
                  <th className="px-5 py-3">Block</th>
                  <th className="px-5 py-3">Area Type</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {subLocations.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-4 font-medium">{item.name}</td>
                    <td className="px-5 py-4">{item.floor || "-"}</td>
                    <td className="px-5 py-4">{item.block || "-"}</td>
                    <td className="px-5 py-4 capitalize">{item.area_type}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="rounded border p-2 text-blue-600 hover:bg-blue-50"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteId(item.id)}
                          className="rounded border p-2 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 size={15} />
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
        title={editingItem ? "Edit Sub-location" : "Add Sub-location"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">
              Sub-location Name
            </label>
            <input
              required
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              placeholder="Enter name"
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Floor</label>
            <input
              value={form.floor}
              onChange={(event) =>
                setForm({ ...form, floor: event.target.value })
              }
              placeholder="e.g. 1"
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Block</label>
            <input
              value={form.block}
              onChange={(event) =>
                setForm({ ...form, block: event.target.value })
              }
              placeholder="e.g. A"
              className="w-full rounded-md border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Area Type</label>
            <select
              value={form.area_type}
              onChange={(event) =>
                setForm({ ...form, area_type: event.target.value })
              }
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="common">Common</option>
              <option value="private">Private</option>
            </select>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="rounded-md border px-4 py-2 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingItem
                  ? "Update Sub-location"
                  : "Create Sub-location"}
            </button>
          </div>
        </form>
      </Modal>

      <Confirm
        isOpen={deleteId !== null}
        title="Delete Sub-location"
        message="Are you sure you want to delete this sub-location?"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

export default AdminLocationDetail;
