
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/utils/apiError";
import { useToast } from "@/components/ui/toast";

const passwordSchema = z
  .object({
    old_password: z.string().min(1, "Old password is required"),
    new_password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Add at least one uppercase letter")
      .regex(/[a-z]/, "Add at least one lowercase letter")
      .regex(/[0-9]/, "Add at least one number")
      .regex(/[^A-Za-z0-9]/, "Add at least one special character"),
    confirm_password: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.new_password !== data.old_password, {
    message: "New password must be different from old password",
    path: ["new_password"],
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type PasswordForm = z.infer<typeof passwordSchema>;

function ChangePassword() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const newPassword = watch("new_password", "");

  const getStrength = (password: string) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  };

  const passwordStrength = getStrength(newPassword);

  const strengthLabel =
    passwordStrength <= 2
      ? "Weak"
      : passwordStrength <= 4
        ? "Medium"
        : "Strong";

  const onSubmit = async (data: PasswordForm) => {
    setSubmitting(true);

    try {
      await api.post("/auth/admin/change-password", {
        old_password: data.old_password,
        new_password: data.new_password,
      });

      showToast("Password changed successfully", "success");
      reset();
    } catch (error) {
      showToast(getApiErrorMessage(error), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const passwordField = (
    label: string,
    name: "old_password" | "new_password" | "confirm_password",
    visible: boolean,
    toggle: () => void,
    placeholder: string,
    error?: string,
  ) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>

      <div className="relative">
        <input
          {...register(name)}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete="new-password"
          className="w-full rounded-lg border border-input bg-background px-4 py-3 pr-12 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        <button
          type="button"
          onClick={toggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          ← Back
        </button>

        <div className="rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <LockKeyhole size={24} />
          </div>

          <h1 className="text-2xl font-bold text-foreground">
            Change Password
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Update your password to keep your account secure.
          </p>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-8 space-y-6"
          >
            {passwordField(
              "Old Password",
              "old_password",
              showOld,
              () => setShowOld(!showOld),
              "Enter your current password",
              errors.old_password?.message,
            )}

            {passwordField(
              "New Password",
              "new_password",
              showNew,
              () => setShowNew(!showNew),
              "Enter your new password",
              errors.new_password?.message,
            )}

            {newPassword && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Password strength
                  </span>
                  <span className="font-semibold">{strengthLabel}</span>
                </div>

                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((item) => (
                    <div
                      key={item}
                      className={`h-2 flex-1 rounded-full ${
                        item <= passwordStrength
                          ? passwordStrength <= 2
                            ? "bg-red-500"
                            : passwordStrength <= 4
                              ? "bg-yellow-500"
                              : "bg-green-500"
                          : "bg-muted"
                      }`}
                    />
                  ))}
                </div>

                <p className="text-xs text-muted-foreground">
                  Use 8+ characters with uppercase, lowercase, number and
                  special character.
                </p>
              </div>
            )}

            {passwordField(
              "Confirm New Password",
              "confirm_password",
              showConfirm,
              () => setShowConfirm(!showConfirm),
              "Re-enter your new password",
              errors.confirm_password?.message,
            )}

            <div className="flex items-start gap-3 rounded-lg bg-primary/5 p-4 text-sm text-muted-foreground">
              <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" />
              <p>
                Choose a strong password that you have not used before.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => reset()}
                className="rounded-lg border border-border px-5 py-3 text-sm font-medium hover:bg-muted"
              >
                Clear
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;
