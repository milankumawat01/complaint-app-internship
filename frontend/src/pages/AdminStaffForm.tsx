
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getProfessions } from "@/services/profession.service";
import {
  createStaff,
  getStaffById,
  updateStaff,
  type StaffFormData,
} from "@/services/staff.service";

import type { Profession } from "@/types/admin.types";
import { useToast } from "@/components/ui/toast";

type FormValues = {
  name: string;
  age: string;
  contact: string;
  email: string;
  profession_id: string;
};

const initialValues: FormValues = {
  name: "",
  age: "",
  contact: "",
  email: "",
  profession_id: "",
};

function AdminStaffForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const isEdit = Boolean(id);

  const [formData, setFormData] = useState<FormValues>(initialValues);
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadFormData = async () => {
      try {
        const professionData = await getProfessions();
        setProfessions(professionData);

        if (id) {
          const staff = await getStaffById(Number(id));

          setFormData({
            name: staff.name,
            age: String(staff.age),
            contact: staff.contact,
            email: staff.email,
            profession_id: String(staff.profession.id),
          });
        }
      } catch {
        showToast("Failed to load staff details.", "error");
      } finally {
        setLoading(false);
      }
    };

    void loadFormData();
  }, [id]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (Number(formData.age) <= 0) {
      showToast("Please enter a valid age.", "error");
      return;
    }

    if (!/^\d{10}$/.test(formData.contact)) {
      showToast("Contact number must be 10 digits.", "error");
      return;
    }

    if (!formData.profession_id) {
      showToast("Please select a profession.", "error");
      return;
    }

    const payload: StaffFormData = {
      name: formData.name.trim(),
      age: Number(formData.age),
      contact: formData.contact,
      email: formData.email.trim(),
      profession_id: Number(formData.profession_id),
    };

    try {
      setSubmitting(true);

      if (id) {
        await updateStaff(Number(id), payload);
        showToast("Staff updated successfully!", "success");
      } else {
        await createStaff(payload);
        showToast("Staff created successfully!", "success");
      }

      navigate("/admin/staff");
    } catch {
      showToast("Failed to save staff. Email or contact may already exist.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="p-6 text-gray-500">Loading staff details...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEdit ? "Edit Staff" : "Create Staff"}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isEdit
            ? "Update staff member information."
            : "Add a new staff member to the system."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Full Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter staff name"
            required
            minLength={2}
            className="w-full rounded-lg border px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Age *
            </label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="Enter age"
              min="1"
              max="100"
              required
              className="w-full rounded-lg border px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Contact Number *
            </label>
            <input
              type="tel"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              placeholder="10-digit mobile number"
              maxLength={10}
              required
              className="w-full rounded-lg border px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="example@email.com"
            required
            className="w-full rounded-lg border px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Profession *
          </label>
          <select
            name="profession_id"
            value={formData.profession_id}
            onChange={handleChange}
            required
            className="w-full rounded-lg border bg-white px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Select Profession</option>
            {professions
              .filter((profession) => profession.is_active)
              .map((profession) => (
                <option key={profession.id} value={profession.id}>
                  {profession.name}
                </option>
              ))}
          </select>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
          <button
            type="button"
            onClick={() => navigate("/admin/staff")}
            disabled={submitting}
            className="rounded-lg border px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting
              ? "Saving..."
              : isEdit
                ? "Update Staff"
                : "Create Staff"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminStaffForm;
