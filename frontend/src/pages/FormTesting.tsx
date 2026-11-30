
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import FormInput from "@/components/forms/FormInput";
import FormSelect from "@/components/forms/FormSelect";
import FormSearchableSelect from "@/components/forms/FormSearchableSelect";
import FormDatePicker from "@/components/forms/FormDatePicker";
import FormTimePicker from "@/components/forms/FormTimePicker";
import FormTextarea from "@/components/forms/FormTextarea";
import FormFileUpload from "@/components/forms/FormFileUpload";
import FormError from "@/components/forms/FormError";
import { useToast } from "@/components/ui/toast";

const formSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  role: z.string().min(1, "Please select a role"),
  department: z.string().min(1, "Please select a department"),
  date: z.string().min(1, "Please select a date"),
  time: z.string().min(1, "Please select a time"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  attachment: z.custom<FileList>(
    (files) => files instanceof FileList && files.length > 0,
    { message: "Please upload a file" },
  ),
});

type FormValues = z.infer<typeof formSchema>;

function FormTesting() {
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      role: "",
      department: "",
      date: "",
      time: "",
      description: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    console.log("Form submitted successfully:", data);
    showToast("Form submitted successfully!", "success");
    reset();
  };

  return (
    <div className="flex min-h-screen w-full justify-center bg-gray-100 px-4 py-10 sm:px-6">
      <div className="w-full max-w-2xl space-y-6 rounded-xl bg-white p-5 shadow-md sm:p-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Form Components Testing
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Test all form fields with React Hook Form and Zod validation.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6"
        >
          <FormInput
            label="Full Name"
            placeholder="Enter your name"
            {...register("fullName")}
            error={errors.fullName?.message}
            required
          />

          <FormInput
            label="Email"
            type="email"
            placeholder="Enter your email"
            {...register("email")}
            error={errors.email?.message}
            required
          />

          <FormSelect
            label="Role"
            options={[
              { label: "Admin", value: "admin" },
              { label: "Resident", value: "resident" },
              { label: "Super Admin", value: "super_admin" },
            ]}
            {...register("role")}
            error={errors.role?.message}
            required
          />

          <FormSearchableSelect
            label="Department"
            options={[
              { label: "Water Supply", value: "water" },
              { label: "Electricity", value: "electricity" },
              { label: "Road Maintenance", value: "roads" },
              { label: "Sanitation", value: "sanitation" },
              { label: "Public Works", value: "public_works" },
            ]}
            {...register("department")}
            error={errors.department?.message}
            required
          />

          <FormDatePicker
            label="Date"
            {...register("date")}
            error={errors.date?.message}
            required
          />

          <FormTimePicker
            label="Time"
            {...register("time")}
            error={errors.time?.message}
            required
          />

          <FormTextarea
            label="Description"
            placeholder="Enter at least 10 characters"
            rows={4}
            {...register("description")}
            error={errors.description?.message}
            required
          />

          <div>
            <FormFileUpload
              label="Attachment"
              accept="image/*,.pdf"
              {...register("attachment")}
              required
            />
            <FormError message={errors.attachment?.message} />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700"
            >
              Submit Form
            </button>

            <button
              type="button"
              onClick={() => reset()}
              className="rounded-md border border-gray-300 px-5 py-2.5 text-gray-700 hover:bg-gray-100"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FormTesting;
