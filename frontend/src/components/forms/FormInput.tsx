
import { forwardRef, type InputHTMLAttributes } from "react";

type FormInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "name"
> & {
  label: string;
  name: string;
  error?: string;
};

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, name, error, required = false, className = "", ...props }, ref) => {
    return (
      <div className="w-full space-y-1">
        <label htmlFor={name} className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>

        <input
          {...props}
          ref={ref}
          id={name}
          name={name}
          required={required}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 ${
            error
              ? "border-red-500 focus:ring-red-200"
              : "border-gray-300 focus:ring-blue-200"
          } ${className}`}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  },
);

FormInput.displayName = "FormInput";

export default FormInput;
