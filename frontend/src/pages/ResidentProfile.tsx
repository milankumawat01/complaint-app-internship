
import { useCallback, useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Building2,
  ArrowLeft,
  Pencil,
  Save,
  X,
  ClipboardList,
  PlusCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  getResidentProfile,
  updateResidentProfile,
  type ResidentProfileUpdate,
} from "@/services/resident.service";
import type { Resident } from "@/types/resident.types";
import { getApiErrorMessage } from "@/utils/apiError";
import { useToast } from "@/components/ui/toast";

function ResidentProfile() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<Resident | null>(null);
  const [formData, setFormData] = useState<ResidentProfileUpdate>({
    name: "",
    email: "",
    block: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getResidentProfile();

      setProfile(data);
      setFormData({
        name: data.name,
        email: data.email,
        block: data.block,
      });
    } catch (err) {
      const message = getApiErrorMessage(err);
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  const handleChange = (
    field: keyof ResidentProfileUpdate,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleEdit = () => {
    if (!profile) return;

    setFormData({
      name: profile.name,
      email: profile.email,
      block: profile.block,
    });

    setIsEditing(true);
  };

  const handleCancel = () => {
    if (!profile) return;

    setFormData({
      name: profile.name,
      email: profile.email,
      block: profile.block,
    });

    setIsEditing(false);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      showToast("Please enter your name.", "error");
      return;
    }

    if (!formData.email.trim()) {
      showToast("Please enter your email address.", "error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    if (!formData.block.trim()) {
      showToast("Please enter your block details.", "error");
      return;
    }

    try {
      setSaving(true);

      const updatedProfile = await updateResidentProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
        block: formData.block.trim(),
      });

      setProfile(updatedProfile);
      setFormData({
        name: updatedProfile.name,
        email: updatedProfile.email,
        block: updatedProfile.block,
      });

      setIsEditing(false);
      showToast("Profile updated successfully.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full animate-pulse space-y-5">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="h-40 w-full rounded-xl bg-white" />
          <div className="h-48 w-full rounded-xl bg-white" />
        </div>

        <p className="mt-4 text-sm text-slate-500">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full rounded-xl border border-red-200 bg-white p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            My Profile
          </h1>

          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="text-sm text-red-600">
              {error || "Unable to load profile details."}
            </p>

            <button
              type="button"
              onClick={() => void fetchProfile()}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const details = [
    {
      label: "Full Name",
      value: profile.name,
      icon: UserRound,
    },
    {
      label: "Email Address",
      value: profile.email,
      icon: Mail,
    },
    {
      label: "Mobile Number",
      value: profile.mobile,
      icon: Phone,
    },
    {
      label: "Block / Flat",
      value: profile.block,
      icon: Building2,
    },
  ];

  return (
    <div className="min-h-screen w-full bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-none space-y-7">
        {/* Header */}
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                My Profile
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                View and manage your personal information.
              </p>
            </div>

            {/* Resident Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/resident/new-complaint")}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <PlusCircle size={18} />
                New Complaint
              </button>

              <button
                type="button"
                onClick={() => navigate("/resident/complaints")}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-600 bg-white px-5 py-3 text-sm font-semibold text-blue-600 shadow-sm transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <ClipboardList size={18} />
                My Complaints
              </button>
            </div>
          </div>
        </div>

        {/* Profile Card */}
        <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Profile Header */}
          <div className="bg-blue-50 p-6 sm:p-8">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white">
                {profile.name.charAt(0).toUpperCase()}
              </div>

              <div className="text-center sm:text-left">
                <h2 className="text-xl font-bold text-slate-900">
                  {profile.name}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Resident Account
                </p>

                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                  <UserRound size={14} />
                  Resident
                </span>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="p-5 sm:p-8">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Personal Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your registered resident account details.
                </p>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleEdit}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  <Pencil size={15} />
                  Edit Profile
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label
                    htmlFor="resident-name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Full Name
                  </label>

                  <input
                    id="resident-name"
                    type="text"
                    value={formData.name}
                    onChange={(event) =>
                      handleChange("name", event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="resident-email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email Address
                  </label>

                  <input
                    id="resident-email"
                    type="email"
                    value={formData.email}
                    onChange={(event) =>
                      handleChange("email", event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="resident-mobile"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Mobile Number
                  </label>

                  <input
                    id="resident-mobile"
                    type="text"
                    value={profile.mobile}
                    readOnly
                    className="w-full cursor-not-allowed rounded-lg border border-slate-300 bg-slate-100 px-4 py-3 text-sm text-slate-500"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Mobile number cannot be changed here.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="resident-block"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Block / Flat
                  </label>

                  <input
                    id="resident-block"
                    type="text"
                    value={formData.block}
                    onChange={(event) =>
                      handleChange("block", event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X size={16} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Save size={16} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {details.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-sm"
                    >
                      <div className="flex items-center gap-2 text-slate-500">
                        <Icon size={18} />
                        <span className="text-xs font-medium">
                          {item.label}
                        </span>
                      </div>

                      <p className="mt-3 break-words text-sm font-semibold text-slate-900">
                        {item.value || "Not provided"}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResidentProfile;
