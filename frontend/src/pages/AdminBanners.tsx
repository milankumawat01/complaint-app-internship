
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  ImagePlus,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  CalendarDays,
  Image as ImageIcon,
  ToggleLeft,
  ToggleRight,
  CheckCircle2,
  AlertCircle,
  Upload,
  Trash,
} from "lucide-react";

import {
  createBanner,
  deleteBanner,
  getBanners,
  updateBanner,
} from "@/services/notifications.service";

import type { Banner } from "@/types/notification.types";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

type BannerForm = {
  title: string;
  starts_on: string;
  ends_on: string;
  file: File | null;
};

type ToastMessage = {
  message: string;
  type: "success" | "error";
} | null;

const initialForm: BannerForm = {
  title: "",
  starts_on: "",
  ends_on: "",
  file: null,
};

const formatDate = (value: string) => {
  if (!value) return "—";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  const [form, setForm] = useState<BannerForm>(initialForm);
  const [preview, setPreview] = useState("");
  const [toast, setToast] = useState<ToastMessage>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showMessage = (message: string, type: "success" | "error") => {
    setToast({ message, type });
  };

  const loadBanners = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getBanners();

      setBanners(data);
    } catch {
      showMessage("Failed to load banners.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBanners();
  }, [loadBanners]);

  useEffect(() => {
    if (!toast) return;

    const timeout = window.setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  const clearPreview = () => {
    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setPreview("");
  };

  const closeModal = () => {
    clearPreview();

    setModalOpen(false);
    setEditingBanner(null);
    setForm(initialForm);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openCreateModal = () => {
    clearPreview();

    setEditingBanner(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (banner: Banner) => {
    clearPreview();

    setEditingBanner(banner);

    setForm({
      title: banner.title,
      starts_on: banner.starts_on,
      ends_on: banner.ends_on,
      file: null,
    });

    setPreview(banner.image_url);
    setModalOpen(true);
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("Please select a valid image file.", "error");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      showMessage("Image size must be less than 5 MB.", "error");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    clearPreview();

    setForm((previous) => ({
      ...previous,
      file,
    }));

    setPreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    clearPreview();

    setForm((previous) => ({
      ...previous,
      file: null,
    }));

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = form.title.trim();

    if (!title) {
      showMessage("Please enter a banner title.", "error");
      return;
    }

    if (!form.starts_on || !form.ends_on) {
      showMessage("Please select both start and end dates.", "error");
      return;
    }

    if (form.starts_on > form.ends_on) {
      showMessage("End date cannot be earlier than start date.", "error");
      return;
    }

    if (!editingBanner && !form.file) {
      showMessage("Please select a banner image.", "error");
      return;
    }

    try {
      setSaving(true);

      if (editingBanner) {
        await updateBanner(editingBanner.id, {
          title,
          starts_on: form.starts_on,
          ends_on: form.ends_on,
        });

        showMessage("Banner updated successfully.", "success");
      } else if (form.file) {
        await createBanner({
          title,
          starts_on: form.starts_on,
          ends_on: form.ends_on,
          file: form.file,
        });

        showMessage("Banner created successfully.", "success");
      }

      closeModal();

      await loadBanners();
    } catch {
      showMessage(
        editingBanner
          ? "Failed to update banner."
          : "Failed to create banner.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (banner: Banner) => {
    try {
      setUpdatingId(banner.id);

      const updated = await updateBanner(banner.id, {
        is_active: !banner.is_active,
      });

      setBanners((previous) =>
        previous.map((item) =>
          item.id === banner.id ? updated : item,
        ),
      );

      showMessage(
        updated.is_active ? "Banner activated." : "Banner deactivated.",
        "success",
      );
    } catch {
      showMessage("Failed to update banner status.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (banner: Banner) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${banner.title}"?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingId(banner.id);

      await deleteBanner(banner.id);

      setBanners((previous) =>
        previous.filter((item) => item.id !== banner.id),
      );

      showMessage("Banner deleted successfully.", "success");
    } catch {
      showMessage("Failed to delete banner.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const getDateStatus = (banner: Banner) => {
    const today = new Date().toISOString().slice(0, 10);

    if (!banner.is_active) return "Inactive";
    if (today < banner.starts_on) return "Scheduled";
    if (today > banner.ends_on) return "Expired";

    return "Active";
  };

  const statusClass = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700";
      case "Scheduled":
        return "bg-blue-100 text-blue-700";
      case "Expired":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="w-full space-y-6 p-4 sm:p-6">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed right-5 top-5 z-[100] flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 shadow-lg ${
            toast.type === "success"
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={20} />
          ) : (
            <AlertCircle size={20} />
          )}

          <p className="text-sm font-medium">{toast.message}</p>

          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Banners
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage promotional banners and their display dates.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadBanners()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={17} />
            Create Banner
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Banners</p>
          <p className="mt-2 text-2xl font-bold">{banners.length}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Active Banners</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {banners.filter((banner) => banner.is_active).length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Inactive Banners</p>
          <p className="mt-2 text-2xl font-bold text-gray-600">
            {banners.filter((banner) => !banner.is_active).length}
          </p>
        </div>
      </div>

      {/* Banner List */}
      {loading ? (
        <div className="rounded-xl border bg-white p-12 text-center text-gray-500">
          Loading banners...
        </div>
      ) : banners.length === 0 ? (
        <div className="rounded-xl border bg-white p-12 text-center">
          <ImageIcon className="mx-auto text-gray-400" size={42} />

          <h3 className="mt-3 font-semibold text-gray-800">
            No banners found
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Create your first banner to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {banners.map((banner) => {
            const status = getDateStatus(banner);
            const isUpdating = updatingId === banner.id;

            return (
              <div
                key={banner.id}
                className="overflow-hidden rounded-xl border bg-white shadow-sm"
              >
                <div className="relative h-48 bg-gray-100">
                  <img
                    src={banner.image_url}
                    alt={banner.title}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${statusClass(status)}`}
                  >
                    {status}
                  </span>
                </div>

                <div className="space-y-4 p-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {banner.title}
                    </h3>

                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={15} />

                      <span>
                        {formatDate(banner.starts_on)} –{" "}
                        {formatDate(banner.ends_on)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t pt-3">
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => void handleToggleStatus(banner)}
                      className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 disabled:opacity-50"
                    >
                      {banner.is_active ? (
                        <ToggleRight
                          size={22}
                          className="text-green-600"
                        />
                      ) : (
                        <ToggleLeft size={22} />
                      )}

                      {banner.is_active ? "Active" : "Inactive"}
                    </button>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => openEditModal(banner)}
                        title="Edit banner"
                        className="rounded-lg border p-2 text-gray-600 hover:bg-gray-50 hover:text-blue-600 disabled:opacity-50"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => void handleDelete(banner)}
                        title="Delete banner"
                        className="rounded-lg border p-2 text-gray-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingBanner ? "Edit Banner" : "Create Banner"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {editingBanner
                    ? "Update banner details and display dates."
                    : "Upload an image and set its display period."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {/* Title */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Banner Title *
                </label>

                <input
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      title: event.target.value,
                    }))
                  }
                  placeholder="Enter banner title"
                  maxLength={150}
                  required
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Banner Image {!editingBanner && "*"}
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  disabled={Boolean(editingBanner)}
                  onChange={(event) => {
                    handleFileChange(event.target.files?.[0] ?? null);
                  }}
                  className="hidden"
                />

                {/* Show upload area only when no preview exists */}
                {!preview && !editingBanner && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-8 text-center transition hover:border-blue-500 hover:bg-blue-50"
                  >
                    <ImagePlus size={34} className="text-gray-400" />

                    <span className="mt-3 text-sm font-medium text-gray-700">
                      Click to upload image
                    </span>

                    <span className="mt-1 text-xs text-gray-500">
                      Image format · Max 5 MB
                    </span>
                  </button>
                )}

                {/* Show selected image instead of upload area */}
                {preview && (
                  <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                    <div className="relative">
                      <img
                        src={preview}
                        alt="Banner preview"
                        className="h-48 w-full object-cover"
                      />

                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-green-700 shadow-sm">
                        <CheckCircle2 size={13} className="mr-1 inline" />
                        Image selected
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 p-3">
                      <p className="text-xs text-gray-500">
                        {form.file
                          ? form.file.name
                          : "Current banner image"}
                      </p>

                      {!editingBanner && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                          >
                            <Upload size={15} />
                            Change Image
                          </button>

                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                          >
                            <Trash size={15} />
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {editingBanner && (
                  <p className="mt-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                    Current API does not support replacing an existing
                    banner image. Create a new banner if you need a
                    different image.
                  </p>
                )}
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Start Date *
                  </label>

                  <input
                    type="date"
                    value={form.starts_on}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        starts_on: event.target.value,
                      }))
                    }
                    required
                    className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    End Date *
                  </label>

                  <input
                    type="date"
                    min={form.starts_on || undefined}
                    value={form.ends_on}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        ends_on: event.target.value,
                      }))
                    }
                    required
                    className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingBanner
                      ? "Update Banner"
                      : "Create Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
