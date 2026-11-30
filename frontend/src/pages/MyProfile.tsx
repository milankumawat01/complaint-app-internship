
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  CircleCheck,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDateIST } from "@/utils/dateUtils";
import { useToast } from "@/components/ui/toast";

type AdminProfileData = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "super_admin";
  is_active: boolean;
  created_at: string;
};

function MyProfile() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [profile, setProfile] = useState<AdminProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<AdminProfileData>("/admin/me");
        setProfile(response.data);
      } catch (err) {
        const message = getApiErrorMessage(err);
        setError(message);
        showToast(message, "error");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [showToast]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-48 rounded bg-muted" />
          <div className="h-40 rounded-xl bg-muted" />
          <div className="h-48 rounded-xl bg-muted" />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <h1 className="text-2xl font-bold text-foreground">
          My Profile
        </h1>
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-600">
            {error || "Unable to load profile details."}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Try Again
          </button>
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
      label: "Role",
      value: profile.role === "super_admin" ? "Super Admin" : "Admin",
      icon: ShieldCheck,
    },
    {
      label: "Account Created",
      value: formatDateIST(profile.created_at),
      icon: CalendarDays,
    },
  ];

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            View your personal and account information.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
          <div className="bg-primary/5 p-6 sm:p-8">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-foreground">
                {profile.name.charAt(0).toUpperCase()}
              </div>

              <div className="text-center sm:text-left">
                <h2 className="text-xl font-bold text-foreground">
                  {profile.name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {profile.email}
                </p>

                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <ShieldCheck size={14} />
                  {profile.role === "super_admin" ? "Super Admin" : "Admin"}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <h3 className="mb-5 text-lg font-semibold text-foreground">
              Account Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              {details.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-border p-4"
                  >
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Icon size={17} />
                      <span className="text-xs font-medium">
                        {item.label}
                      </span>
                    </div>

                    <p className="mt-3 break-words text-sm font-semibold text-foreground">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-border p-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Account Status
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Current status of your admin account
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  profile.is_active
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                <CircleCheck size={14} />
                {profile.is_active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyProfile;
