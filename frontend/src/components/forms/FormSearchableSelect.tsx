
import { forwardRef, type SelectHTMLAttributes } from "react";

type FormSearchableSelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "name"
> & {
  label: string;
  name: string;
  options: { label: string; value: string }[];
  error?: string;
};

const FormSearchableSelect = forwardRef<
  HTMLSelectElement,
  FormSearchableSelectProps
>(
  (
    {
      label,
      name,
      options,
      error,
      required = false,
      className = "",
      ...props
    },
    ref,
  ) => {
    return (
      <div className="w-full space-y-2">
        <label
          htmlFor={name}
          className="text-sm font-medium text-gray-700"
        >
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>

        <select
          {...props}
          ref={ref}
          id={name}
          name={name}
          required={required}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-md border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 ${
            error
              ? "border-red-500 focus:ring-red-200"
              : "border-gray-300 focus:ring-blue-200"
          } ${className}`}
        >
          <option value="">Select {label}</option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  },
);

FormSearchableSelect.displayName = "FormSearchableSelect";

export default FormSearchableSelect;
