
import { useEffect, useState } from "react";
import {
  ImagePlus,
  Send,
  Users,
  UserRound,
  X,
} from "lucide-react";

import { getStaff } from "@/services/staff.service";
import type { Staff } from "@/services/staff.service";
import {
  sendNotification,
  uploadNotificationImage,
} from "@/services/notifications.service";
import { useToast } from "@/components/ui/toast";

function AdminSendNotification() {
  const { showToast } = useToast();

  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [sending, setSending] = useState(false);

  const [recipientType, setRecipientType] = useState<"all" | "single">("all");
  const [staffId, setStaffId] = useState("");

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    const loadStaff = async () => {
      try {
        const response = await getStaff({
          status: "ACTIVE",
          page: 1,
          page_size: 100,
        });

        setStaffList(response.items);
      } catch {
        showToast("Unable to load staff list.", "error");
      } finally {
        setLoadingStaff(false);
      }
    };

    loadStaff();
  }, []);

  const handleImageChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Image size must be less than 5 MB.", "error");
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImage(null);
    setImagePreview("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || !body.trim()) {
      showToast("Title and message are required.", "error");
      return;
    }

    if (recipientType === "single" && !staffId) {
      showToast("Please select a staff member.", "error");
      return;
    }

    try {
      setSending(true);

      let imageUrl: string | undefined;

      if (image) {
        const uploaded = await uploadNotificationImage(image);
        imageUrl = uploaded.url;
      }

      const payload = {
        title: title.trim(),
        body: body.trim(),
        ...(recipientType === "all"
          ? { all: true }
          : { staff_id: Number(staffId) }),
        ...(imageUrl ? { image_url: imageUrl } : {}),
      };

      const result = await sendNotification(payload);

      showToast(
        `Notification queued successfully for ${result.queued} recipient(s).`,
        "success",
      );

      setTitle("");
      setBody("");
      setStaffId("");
      removeImage();
      setRecipientType("all");
    } catch {
      showToast("Unable to send notification. Please try again.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Send Notification
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Send a notification to an individual staff member or all staff.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Notification Details
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter the message and choose its recipients.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Send To
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setRecipientType("all")}
                  className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                    recipientType === "all"
                      ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <Users className="text-blue-600" size={22} />
                  <div>
                    <p className="font-semibold text-gray-900">All Staff</p>
                    <p className="text-xs text-gray-500">
                      Send to every staff member
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRecipientType("single")}
                  className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                    recipientType === "single"
                      ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <UserRound className="text-blue-600" size={22} />
                  <div>
                    <p className="font-semibold text-gray-900">
                      Specific Staff
                    </p>
                    <p className="text-xs text-gray-500">
                      Choose one staff member
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {recipientType === "single" && (
              <div>
                <label
                  htmlFor="staff"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Select Staff <span className="text-red-500">*</span>
                </label>

                <select
                  id="staff"
                  value={staffId}
                  onChange={(event) => setStaffId(event.target.value)}
                  disabled={loadingStaff}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                >
                  <option value="">
                    {loadingStaff ? "Loading staff..." : "Select staff member"}
                  </option>

                  {staffList.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name} - {staff.contact}
                    </option>
                  ))}
                </select>

                {!loadingStaff && staffList.length === 0 && (
                  <p className="mt-2 text-sm text-amber-600">
                    No active staff members found.
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="notification-title"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Notification Title <span className="text-red-500">*</span>
              </label>

              <input
                id="notification-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={150}
                required
                placeholder="e.g. Important Announcement"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <p className="mt-1 text-right text-xs text-gray-400">
                {title.length}/150
              </p>
            </div>

            <div>
              <label
                htmlFor="notification-body"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Message <span className="text-red-500">*</span>
              </label>

              <textarea
                id="notification-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={5}
                maxLength={2000}
                required
                placeholder="Write your notification message..."
                className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {body.length}/2000
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Attach Image <span className="text-gray-400">(Optional)</span>
              </label>

              {!image ? (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-7 text-center transition hover:border-blue-400 hover:bg-blue-50">
                  <ImagePlus size={30} className="text-gray-400" />
                  <span className="mt-2 text-sm font-medium text-gray-700">
                    Click to upload an image
                  </span>
                  <span className="mt-1 text-xs text-gray-500">
                    PNG, JPG, WEBP (Maximum 5 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) =>
                      handleImageChange(event.target.files?.[0] ?? null)
                    }
                  />
                </label>
              ) : (
                <div className="relative w-fit max-w-full rounded-lg border p-2">
                  <img
                    src={imagePreview}
                    alt="Notification preview"
                    className="max-h-56 max-w-full rounded-md object-contain"
                  />

                  <button
                    type="button"
                    onClick={removeImage}
                    aria-label="Remove image"
                    className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1.5 text-white shadow hover:bg-red-700"
                  >
                    <X size={16} />
                  </button>

                  <p className="mt-2 max-w-xs truncate text-xs text-gray-500">
                    {image.name}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
              <button
                type="button"
                onClick={() => {
                  setTitle("");
                  setBody("");
                  setStaffId("");
                  removeImage();
                }}
                disabled={sending}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Clear Form
              </button>

              <button
                type="submit"
                disabled={
                  sending ||
                  (recipientType === "single" &&
                    (loadingStaff || staffList.length === 0))
                }
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={17} />
                {sending ? "Sending..." : "Send Notification"}
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-5">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900">Delivery Summary</h2>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Recipients</span>
                <span className="font-medium text-gray-900">
                  {recipientType === "all"
                    ? "All Staff"
                    : "One Staff Member"}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Active Staff</span>
                <span className="font-medium text-gray-900">
                  {loadingStaff ? "..." : staffList.length}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Image Attached</span>
                <span className="font-medium text-gray-900">
                  {image ? "Yes" : "No"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
            <h2 className="font-semibold text-blue-900">Before Sending</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-blue-800">
              <li>Check the notification title and message.</li>
              <li>Confirm the selected recipient.</li>
              <li>Optional image must be smaller than 5 MB.</li>
              <li>Sending queues the notification for delivery.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminSendNotification;
