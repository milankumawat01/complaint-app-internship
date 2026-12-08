
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { getApiErrorMessage } from "@/utils/apiError";

function ResidentLogin() {
  const navigate = useNavigate();

  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    if (!otpSent || resendCountdown <= 0) return;

    const timer = window.setInterval(() => {
      setResendCountdown((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [otpSent, resendCountdown]);

  async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/resident/send-otp", { mobile });

      setOtpSent(true);
      setOtp("");
      setResendCountdown(30);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    setError("");

    try {
      setLoading(true);

      await api.post("/auth/resident/send-otp", { mobile });

      setOtp("");
      setResendCountdown(30);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{4,6}$/.test(otp)) {
      setError("Please enter a valid OTP.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post("/auth/resident/verify-otp", {
        mobile,
        otp,
      });

      if (data.user?.role !== "resident") {
        setError("This account does not have resident access.");
        return;
      }

      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/resident", { replace: true });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function handleChangeMobile() {
    setOtpSent(false);
    setOtp("");
    setError("");
    setResendCountdown(0);
  }

  const formattedCountdown = `00:${String(resendCountdown).padStart(2, "0")}`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-white">
            {otpSent ? <ShieldCheck size={28} /> : <Phone size={28} />}
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Resident Login
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {otpSent
              ? "Enter the OTP sent to your mobile number."
              : "Login using your registered mobile number."}
          </p>
        </div>

        {!otpSent ? (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div>
              <label
                htmlFor="mobile"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Mobile Number
              </label>

              <input
                id="mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(event) =>
                  setMobile(event.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter 10-digit mobile number"
                className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700"
            >
              {loading ? "Sending..." : "Send OTP"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <label
                htmlFor="otp"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Enter OTP
              </label>

              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter OTP"
                className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-slate-500">
                Mobile: {mobile}
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>

            <div className="text-center text-sm">
              {resendCountdown > 0 ? (
                <p className="text-slate-500">
                  Resend OTP in{" "}
                  <span className="font-semibold text-blue-600">
                    {formattedCountdown}
                  </span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="font-medium text-blue-600 hover:underline disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Resend OTP"}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleChangeMobile}
              className="w-full text-sm text-slate-500 hover:text-blue-600 hover:underline"
            >
              Change mobile number
            </button>
          </form>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

export default ResidentLogin;
