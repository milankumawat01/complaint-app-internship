
import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2, Send } from "lucide-react";

import PublicLayout from "@/components/layouts/PublicLayout";
import {
  getPublicForm,
  submitPublicForm,
  type PublicForm as PublicFormData,
} from "@/services/forms.service";
import type { FormField } from "@/types/form.types";

type FieldValue = string | string[] | boolean | File | null;
type FormValues = Record<string, FieldValue>;

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

function PublicForm() {
  const { id } = useParams<{ id: string }>();
  const formId = Number(id);

  const [form, setForm] = useState<PublicFormData | null>(null);
  const [values, setValues] = useState<FormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let active = true;

    const loadForm = async () => {
      if (!id || !Number.isInteger(formId) || formId <= 0) {
        setLoadError("Invalid form link.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setLoadError("");

        const result = await getPublicForm(formId);

        if (active) {
          setForm(result);
        }
      } catch {
        if (active) {
          setLoadError("This form could not be found or is no longer available.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadForm();

    return () => {
      active = false;
    };
  }, [formId, id]);

  const updateValue = (key: string, value: FieldValue) => {
    setValues((previous) => ({
      ...previous,
      [key]: value,
    }));

    setErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });

    setSubmitError("");
  };

  const validateForm = () => {
    if (!form) return false;

    const nextErrors: Record<string, string> = {};

    form.fields.forEach((field) => {
      if (!field.required) return;

      const value = values[field.key];

      const empty =
        value === undefined ||
        value === null ||
        value === "" ||
        (Array.isArray(value) && value.length === 0) ||
        (typeof value === "string" && value.trim() === "");

      if (empty || value === false) {
        nextErrors[field.key] = `${field.label} is required.`;
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form || !validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");

      const responseData: Record<string, unknown> = {};

      form.fields.forEach((field) => {
        const value = values[field.key];

        if (value instanceof File) {
          // The current response API accepts JSON, so submit the filename.
          responseData[field.key] = value.name;
        } else if (field.type === "number" && value !== "" && value != null) {
          responseData[field.key] = Number(value);
        } else {
          responseData[field.key] = value ?? "";
        }
      });

      await submitPublicForm(form.id, responseData);
      setSubmitSuccess(true);
      setValues({});
      setErrors({});
    } catch {
      setSubmitError(
        "Your response could not be submitted. Please check your details and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (field: FormField) => {
    const value = values[field.key];
    const error = errors[field.key];
    const options = field.options ?? [];
    const fieldId = `field-${field.key}`;

    return (
      <div key={field.key} className="space-y-1">
        <label
          htmlFor={fieldId}
          className="block text-sm font-semibold text-slate-800"
        >
          {field.label}
          {field.required && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </label>

        {field.type === "textarea" && (
          <textarea
            id={fieldId}
            rows={4}
            required={field.required}
            value={typeof value === "string" ? value : ""}
            onChange={(event) =>
              updateValue(field.key, event.target.value)
            }
            placeholder={`Enter ${field.label.toLowerCase()}`}
            className={`${inputClass} resize-y`}
          />
        )}

        {(field.type === "text" ||
          field.type === "email" ||
          field.type === "number" ||
          field.type === "date") && (
          <input
            id={fieldId}
            type={field.type}
            required={field.required}
            value={typeof value === "string" ? value : ""}
            onChange={(event) =>
              updateValue(field.key, event.target.value)
            }
            placeholder={
              field.type === "date"
                ? undefined
                : `Enter ${field.label.toLowerCase()}`
            }
            className={inputClass}
          />
        )}

        {field.type === "select" && (
          <select
            id={fieldId}
            required={field.required}
            value={typeof value === "string" ? value : ""}
            onChange={(event) =>
              updateValue(field.key, event.target.value)
            }
            className={inputClass}
          >
            <option value="">Select an option</option>
            {options.map((option, index) => (
              <option key={`${option}-${index}`} value={option}>
                {option}
              </option>
            ))}
          </select>
        )}

        {field.type === "radio" && (
          <div className="mt-3 space-y-3">
            {options.map((option, index) => (
              <label
                key={`${option}-${index}`}
                className="flex cursor-pointer items-center gap-3 text-sm text-slate-700"
              >
                <input
                  type="radio"
                  name={field.key}
                  value={option}
                  checked={value === option}
                  onChange={() => updateValue(field.key, option)}
                  className="h-4 w-4 accent-blue-600"
                />
                {option}
              </label>
            ))}
          </div>
        )}

        {field.type === "checkbox" && (
          <div className="mt-3 space-y-3">
            {options.length > 0 ? (
              options.map((option, index) => {
                const selected = Array.isArray(value) ? value : [];

                return (
                  <label
                    key={`${option}-${index}`}
                    className="flex cursor-pointer items-center gap-3 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(option)}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? [...selected, option]
                          : selected.filter((item) => item !== option);

                        updateValue(field.key, next);
                      }}
                      className="h-4 w-4 rounded accent-blue-600"
                    />
                    {option}
                  </label>
                );
              })
            ) : (
              <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={value === true}
                  onChange={(event) =>
                    updateValue(field.key, event.target.checked)
                  }
                  className="h-4 w-4 rounded accent-blue-600"
                />
                Yes
              </label>
            )}
          </div>
        )}

        {field.type === "file" && (
          <input
            id={fieldId}
            type="file"
            required={field.required}
            onChange={(event) =>
              updateValue(field.key, event.target.files?.[0] ?? null)
            }
            className={`${inputClass} file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700`}
          />
        )}

        {error && (
          <p className="mt-2 text-sm text-red-600">{error}</p>
        )}
      </div>
    );
  };

  return (
    <PublicLayout>
      <main className="min-h-[70vh] bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-3xl">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          {loading && (
            <div className="flex min-h-64 items-center justify-center gap-3 text-slate-500">
              <Loader2 className="animate-spin" size={22} />
              Loading form...
            </div>
          )}

          {!loading && loadError && (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
              <h1 className="text-xl font-bold text-slate-900">
                Form unavailable
              </h1>
              <p className="mt-2 text-sm text-red-600">{loadError}</p>
              <Link
                to="/"
                className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Go to home
              </Link>
            </div>
          )}

          {!loading && form && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8 text-white sm:px-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">
                  Public form
                </p>
                <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                  {form.name}
                </h1>
                {form.description && (
                  <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
                    {form.description}
                  </p>
                )}
                <p className="mt-5 text-xs text-blue-100">
                  Fields marked with * are required.
                </p>
              </div>

              <div className="p-6 sm:p-8">
                {submitSuccess ? (
                  <div className="py-10 text-center">
                    <CheckCircle2
                      size={56}
                      className="mx-auto text-green-500"
                    />
                    <h2 className="mt-5 text-2xl font-bold text-slate-900">
                      Response submitted!
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Thank you. Your response has been recorded successfully.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitSuccess(false);
                        setValues({});
                        setErrors({});
                      }}
                      className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      Submit another response
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    {form.fields.length === 0 ? (
                      <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                        This form does not have any fields yet.
                      </p>
                    ) : (
                      <div className="space-y-6">
                        {form.fields.map(renderField)}
                      </div>
                    )}

                    {submitError && (
                      <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {submitError}
                      </p>
                    )}

                    <div className="mt-8 border-t border-slate-100 pt-6">
                      <button
                        type="submit"
                        disabled={submitting || form.fields.length === 0}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {submitting ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Send size={17} />
                            Submit response
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}

export default PublicForm;
