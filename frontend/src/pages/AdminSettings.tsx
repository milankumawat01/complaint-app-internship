
import { useEffect, useState } from "react";
import api from "@/lib/api";
import type { Settings } from "@/types/admin.types";
import { useToast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/utils/apiError";
import SkeletonLoader from "@/components/SkeletonLoader";
import ErrorState from "@/components/ErrorState";

function AdminSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const { showToast } = useToast();

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<Settings>("/admin/settings");
      setSettings(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = <K extends keyof Settings>(
    field: K,
    value: Settings[K],
  ) => {
    setSettings((previous) =>
      previous ? { ...previous, [field]: value } : previous,
    );
  };

  const handleSave = async () => {
    if (!settings) return;

    if (
      settings.complaint_number_start < 1 ||
      !Number.isInteger(settings.complaint_number_start)
    ) {
      showToast("Complaint number must be a positive whole number.", "error");
      return;
    }

    if (
      !settings.morning_shift_start ||
      !settings.morning_shift_end ||
      !settings.night_shift_start ||
      !settings.night_shift_end
    ) {
      showToast("Please fill all shift timings.", "error");
      return;
    }

    try {
      setSaving(true);

      const response = await api.patch<Settings>(
        "/admin/settings",
        settings,
      );

      setSettings(response.data);
      showToast("Settings saved successfully!", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <SkeletonLoader />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={fetchSettings}
      />
    );
  }

  if (!settings) return null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          System Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage GPS, complaint numbering, shift timings and material requests.
        </p>
      </div>

      {/* GPS Settings */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800">
          Location Settings
        </h2>

        <div className="mt-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-gray-700">
              GPS Mandatory
            </p>
            <p className="text-sm text-gray-500">
              Require GPS location when submitting a complaint.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.gps_mandatory}
            onClick={() =>
              handleChange("gps_mandatory", !settings.gps_mandatory)
            }
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
              settings.gps_mandatory ? "bg-blue-600" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                settings.gps_mandatory ? "left-5.5" : "left-0.5"
              }`}
            />
          </button>
        </div>
      </section>

      {/* Complaint Number */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800">
          Complaint Settings
        </h2>

        <div className="mt-5 max-w-sm space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Complaint Number Start
          </label>

          <input
            type="number"
            min="1"
            value={settings.complaint_number_start}
            onChange={(event) =>
              handleChange(
                "complaint_number_start",
                Number(event.target.value),
              )
            }
            className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <p className="text-xs text-gray-500">
            New complaint numbering will start from this number.
          </p>
        </div>
      </section>

      {/* Shift Timings */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800">
          Shift Timings
        </h2>

        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div className="space-y-4">
            <h3 className="font-medium text-gray-700">
              Morning Shift
            </h3>

            <div>
              <label className="mb-1 block text-sm text-gray-600">
                Start Time
              </label>
              <input
                type="time"
                value={settings.morning_shift_start}
                onChange={(event) =>
                  handleChange("morning_shift_start", event.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-600">
                End Time
              </label>
              <input
                type="time"
                value={settings.morning_shift_end}
                onChange={(event) =>
                  handleChange("morning_shift_end", event.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-gray-700">
              Night Shift
            </h3>

            <div>
              <label className="mb-1 block text-sm text-gray-600">
                Start Time
              </label>
              <input
                type="time"
                value={settings.night_shift_start}
                onChange={(event) =>
                  handleChange("night_shift_start", event.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-600">
                End Time
              </label>
              <input
                type="time"
                value={settings.night_shift_end}
                onChange={(event) =>
                  handleChange("night_shift_end", event.target.value)
                }
                className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Material Request Settings */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800">
          Material Request Settings
        </h2>

        <div className="mt-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-gray-700">
              Auto-Accept Material Requests
            </p>
            <p className="text-sm text-gray-500">
              Automatically accept incoming material requests.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.auto_accept_material_requests}
            onClick={() =>
              handleChange(
                "auto_accept_material_requests",
                !settings.auto_accept_material_requests,
              )
            }
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
              settings.auto_accept_material_requests
                ? "bg-blue-600"
                : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                settings.auto_accept_material_requests
                  ? "left-5.5"
                  : "left-0.5"
              }`}
            />
          </button>
        </div>
      </section>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}

export default AdminSettings;
