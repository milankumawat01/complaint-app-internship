
import { forwardRef, useEffect, useState, type InputHTMLAttributes } from "react";

type FormFileUploadProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "name" | "type"
> & {
  label: string;
  name: string;
  error?: string;
};

const FormFileUpload = forwardRef<HTMLInputElement, FormFileUploadProps>(
  ({ label, name, error, required = false, className = "", onChange, ...props }, ref) => {
    const [preview, setPreview] = useState<string | null>(null);
    const [fileName, setFileName] = useState("");

    useEffect(() => {
      return () => {
        if (preview) {
          URL.revokeObjectURL(preview);
        }
      };
    }, [preview]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      if (preview) {
        URL.revokeObjectURL(preview);
      }

      setPreview(null);
      setFileName(file?.name ?? "");

      if (file?.type.startsWith("image/")) {
        setPreview(URL.createObjectURL(file));
      }

      onChange?.(event);
    };

    return (
      <div className="w-full space-y-2">
        <label htmlFor={name} className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </label>

        <input
          {...props}
          ref={ref}
          id={name}
          name={name}
          type="file"
          required={required}
          onChange={handleChange}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-md border bg-white px-3 py-2 text-sm ${
            error ? "border-red-500" : "border-gray-300"
          } ${className}`}
        />

        {preview && (
          <img
            src={preview}
            alt="Selected file preview"
            className="h-32 w-32 rounded-md border object-cover"
          />
        )}

        {fileName && (
          <p className="text-sm text-gray-600">
            Selected file: {fileName}
          </p>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    );
  },
);

FormFileUpload.displayName = "FormFileUpload";

export default FormFileUpload;
