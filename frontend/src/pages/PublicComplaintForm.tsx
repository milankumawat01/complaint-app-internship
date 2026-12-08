
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileText,
  LoaderCircle,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  Mail,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import {
  createPublicComplaint,
  getPublicComplaintTypes,
  type CreatePublicComplaintPayload,
} from "@/services/complaints.service";

import type { ComplaintType } from "@/types/complaint.types";

type FormData = {
  name: string;
  contact: string;
  email: string;
  block: string;
  type_id: string;
  preferred_time: string;
  description: string;
};

const initialForm: FormData = {
  name: "",
  contact: "",
  email: "",
  block: "",
  type_id: "",
  preferred_time: "",
  description: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

function PublicComplaintForm() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [complaintTypes, setComplaintTypes] = useState<ComplaintType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [typeError, setTypeError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof FormData, string>>
  >({});
  const [complaintNumber, setComplaintNumber] = useState("");

  useEffect(() => {
    const loadComplaintTypes = async () => {
      try {
        setLoadingTypes(true);
        setTypeError("");

        const data = await getPublicComplaintTypes();
        setComplaintTypes(data);
      } catch {
        setTypeError(
          "Unable to load complaint categories. Please try again.",
        );
      } finally {
        setLoadingTypes(false);
      }
    };

    loadComplaintTypes();
  }, []);

  const handleChange = (
    field: keyof FormData,
    value: string,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [field]: "",
    }));

    setError("");
  };

  const validateForm = () => {
    const errors: Partial<Record<keyof FormData, string>> = {};

    if (!form.name.trim()) {
      errors.name = "Please enter your full name.";
    } else if (form.name.trim().length < 3) {
      errors.name = "Name must contain at least 3 characters.";
    }

    if (!form.contact.trim()) {
      errors.contact = "Please enter your mobile number.";
    } else if (!/^[6-9]\d{9}$/.test(form.contact.trim())) {
      errors.contact = "Enter a valid 10-digit Indian mobile number.";
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      errors.email = "Please enter a valid email address.";
    }

    if (!form.block.trim()) {
      errors.block = "Please enter your block or flat number.";
    }

    if (!form.type_id) {
      errors.type_id = "Please select a complaint category.";
    }

    if (!form.description.trim()) {
      errors.description = "Please describe your complaint.";
    } else if (form.description.trim().length < 10) {
      errors.description =
        "Description must contain at least 10 characters.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    const payload: CreatePublicComplaintPayload = {
      name: form.name.trim(),
      contact: form.contact.trim(),
      ...(form.email.trim()
        ? { email: form.email.trim() }
        : {}),
      block: form.block.trim(),
      type_id: Number(form.type_id),
      ...(form.preferred_time
        ? { preferred_time: form.preferred_time }
        : {}),
      description: form.description.trim(),
    };

    try {
      setSubmitting(true);

      const response = await createPublicComplaint(payload);

      setComplaintNumber(response.number);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setFieldErrors({});
    setError("");
    setComplaintNumber("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Success Screen
  if (complaintNumber) {
    return (
      <div className="min-h-[75vh] bg-slate-50 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 px-6 py-12 text-center text-white sm:px-12">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
                <CheckCircle2 size={48} />
              </div>

              <h1 className="mt-6 text-3xl font-bold sm:text-4xl">
                Complaint Submitted!
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-green-50 sm:text-base">
                Your complaint has been registered successfully.
                Our team will review it and take the necessary action.
              </p>
            </div>

            <div className="p-6 sm:p-10">
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center">
                <p className="text-sm font-semibold text-slate-500">
                  YOUR COMPLAINT NUMBER
                </p>

                <div className="mt-3 flex items-center justify-center gap-3">
                  <span className="text-4xl font-extrabold tracking-wider text-blue-700">
                    #{complaintNumber}
                  </span>

                  <ClipboardCheck
                    className="text-blue-600"
                    size={25}
                  />
                </div>

                <p className="mt-3 text-sm text-slate-600">
                  Save this number to track your complaint status.
                </p>
              </div>

              <div className="mt-6 rounded-xl bg-slate-50 p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className="mt-0.5 shrink-0 text-emerald-600"
                    size={22}
                  />

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      What happens next?
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Your complaint will be reviewed by our
                      management team. You can use your complaint
                      number and registered mobile number to
                      check its progress.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/track-complaint"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  Track Complaint
                  <ArrowRight size={18} />
                </Link>

                <button
                  type="button"
                  onClick={resetForm}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <RotateCcw size={17} />
                  Submit Another
                </button>
              </div>

              <div className="mt-5 text-center">
                <Link
                  to="/"
                  className="text-sm font-medium text-slate-500 transition hover:text-blue-600"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-4 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-100 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <div className="mt-8 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-50">
              <FileText size={15} />
              PUBLIC COMPLAINT PORTAL
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Submit Your Complaint
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Tell us about the issue you are facing. Fill in the
              details below and our team will work to resolve it.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-5 text-sm text-blue-100">
            <span className="flex items-center gap-2">
              <ShieldCheck size={17} />
              Secure submission
            </span>

            <span className="flex items-center gap-2">
              <Clock3 size={17} />
              Quick registration
            </span>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="px-4 py-10 sm:py-14">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_300px]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
              <h2 className="text-xl font-bold text-slate-900">
                Complaint Details
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Fields marked with * are mandatory.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-7 p-6 sm:p-8"
            >
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0"
                  />
                  <p>{error}</p>
                </div>
              )}

              {/* Personal Information */}
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <User size={20} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-800">
                      Personal Information
                    </h3>
                    <p className="text-xs text-slate-500">
                      Your contact details
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="name">
                      Full Name <span className="text-red-500">*</span>
                    </label>

                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(e) =>
                        handleChange("name", e.target.value)
                      }
                      className={inputClass}
                    />

                    {fieldErrors.name && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="contact">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>

                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="contact"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        value={form.contact}
                        onChange={(e) =>
                          handleChange(
                            "contact",
                            e.target.value.replace(/\D/g, "").slice(0, 10),
                          )
                        }
                        className={`${inputClass} pl-11`}
                      />
                    </div>

                    {fieldErrors.contact && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {fieldErrors.contact}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="email">
                      Email Address
                      <span className="ml-1 font-normal text-slate-400">
                        (Optional)
                      </span>
                    </label>

                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) =>
                          handleChange("email", e.target.value)
                        }
                        className={`${inputClass} pl-11`}
                      />
                    </div>

                    {fieldErrors.email && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="block">
                      Block / Flat Number
                      <span className="text-red-500"> *</span>
                    </label>

                    <div className="relative">
                      <MapPin
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        id="block"
                        type="text"
                        placeholder="e.g. B-204"
                        value={form.block}
                        onChange={(e) =>
                          handleChange("block", e.target.value)
                        }
                        className={`${inputClass} pl-11`}
                      />
                    </div>

                    {fieldErrors.block && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {fieldErrors.block}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100" />

              {/* Complaint Information */}
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <ClipboardCheck size={20} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-800">
                      Complaint Information
                    </h3>
                    <p className="text-xs text-slate-500">
                      Tell us about the issue
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label
                      className={labelClass}
                      htmlFor="type_id"
                    >
                      Complaint Category
                      <span className="text-red-500"> *</span>
                    </label>

                    <select
                      id="type_id"
                      value={form.type_id}
                      onChange={(e) =>
                        handleChange("type_id", e.target.value)
                      }
                      disabled={loadingTypes || complaintTypes.length === 0}
                      className={inputClass}
                    >
                      <option value="">
                        {loadingTypes
                          ? "Loading categories..."
                          : "Select complaint category"}
                      </option>

                      {complaintTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                    </select>

                    {fieldErrors.type_id && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {fieldErrors.type_id}
                      </p>
                    )}

                    {typeError && (
                      <div className="mt-2">
                        <p className="text-xs text-red-600">
                          {typeError}
                        </p>

                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              setLoadingTypes(true);
                              setTypeError("");
                              const data = await getPublicComplaintTypes();
                              setComplaintTypes(data);
                            } catch {
                              setTypeError(
                                "Unable to load categories. Please try again.",
                              );
                            } finally {
                              setLoadingTypes(false);
                            }
                          }}
                          className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          Retry loading categories
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      className={labelClass}
                      htmlFor="preferred_time"
                    >
                      Preferred Visit Time
                      <span className="ml-1 font-normal text-slate-400">
                        (Optional)
                      </span>
                    </label>

                    <select
                      id="preferred_time"
                      value={form.preferred_time}
                      onChange={(e) =>
                        handleChange("preferred_time", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">No preference</option>
                      <option value="09:00-12:00">
                        Morning (9 AM - 12 PM)
                      </option>
                      <option value="12:00-15:00">
                        Afternoon (12 PM - 3 PM)
                      </option>
                      <option value="15:00-18:00">
                        Evening (3 PM - 6 PM)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      className={labelClass}
                      htmlFor="description"
                    >
                      Complaint Description
                      <span className="text-red-500"> *</span>
                    </label>

                    <textarea
                      id="description"
                      rows={5}
                      maxLength={1000}
                      placeholder="Describe your problem in detail. Include the location and any useful information..."
                      value={form.description}
                      onChange={(e) =>
                        handleChange("description", e.target.value)
                      }
                      className={`${inputClass} resize-y`}
                    />

                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      {fieldErrors.description ? (
                        <p className="text-xs text-red-600">
                          {fieldErrors.description}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400">
                          Minimum 10 characters
                        </p>
                      )}

                      <span className="shrink-0 text-xs text-slate-400">
                        {form.description.length}/1000
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div className="border-t border-slate-100 pt-6">
                <p className="mb-5 text-xs leading-5 text-slate-500">
                  Please verify your information before submitting.
                  Your complaint number will be generated after
                  successful registration.
                </p>

                <button
                  type="submit"
                  disabled={submitting || loadingTypes || complaintTypes.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={19}
                        className="animate-spin"
                      />
                      Submitting Complaint...
                    </>
                  ) : (
                    <>
                      Submit Complaint
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Information Sidebar */}
          <aside className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ShieldCheck size={23} />
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                How it works
              </h3>

              <div className="mt-5 space-y-5">
                <div className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    1
                  </span>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Submit your complaint
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Fill in your details and describe the issue.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    2
                  </span>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Get complaint number
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Receive a unique number after submission.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    3
                  </span>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Track your complaint
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Check progress using your number and mobile.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <div className="flex items-center gap-2 text-blue-700">
                <Phone size={19} />
                <h3 className="font-bold">Need Help?</h3>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Make sure your mobile number is correct. It will
                be used to verify your complaint while tracking.
              </p>

              <Link
                to="/track-complaint"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                Track Existing Complaint
                <ArrowRight size={16} />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

export default PublicComplaintForm;
