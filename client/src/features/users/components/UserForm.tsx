import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { userSchema, type UserFormData } from "../schema";
import type { User } from "../types";

interface Props {
  defaultValues?: Partial<User>;
  onSubmit: (data: UserFormData) => void | Promise<void>;
  isSubmitting?: boolean;
}

const roleOptions = [
  { value: "ADMIN", label: "Admin" },
  { value: "HR", label: "HR" },
  { value: "INSTRUCTOR", label: "Instructor" },
  { value: "EMPLOYEE", label: "Employee" },
];

const departmentOptions = [
  "Flight Operations",
  "Engineering",
  "Finance",
  "Human Resources",
  "Information Technology",
  "Customer Service",
  "Security",
  "Administration",
  "Other",
];

const designationOptions = [
  "Pilot",
  "Cabin Crew",
  "Engineer",
  "Accountant",
  "HR Manager",
  "Software Engineer",
  "Customer Support Officer",
  "Security Officer",
  "Administrator",
  "Other",
];

const UserForm = ({ defaultValues, onSubmit, isSubmitting = false }: Props) => {
  const [departmentCustom, setDepartmentCustom] = useState(false);
  const [designationCustom, setDesignationCustom] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues,
  });

  useEffect(() => {
    if (defaultValues) {
      reset(defaultValues);
      setDepartmentCustom(defaultValues.department === "Other");
      setDesignationCustom(defaultValues.designation === "Other");
    }
  }, [defaultValues, reset]);

  const selectedDepartment = watch("department");
  const selectedDesignation = watch("designation");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Employee ID</label>
          <input {...register("employeeId")} placeholder="Employee ID" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          {errors.employeeId && <p className="mt-1 text-sm text-red-500">{errors.employeeId.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
          <input {...register("name")} placeholder="Full Name" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input {...register("email")} placeholder="Email" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Department</label>
          <select
            {...register("department")}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            onChange={(e) => {
              register("department").onChange(e);
              setDepartmentCustom(e.target.value === "Other");
              if (e.target.value !== "Other") {
                setValue("department", e.target.value);
              }
            }}
          >
            <option value="">Select department</option>
            {departmentOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {departmentCustom && (
            <input
              type="text"
              placeholder="Enter custom department"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={typeof selectedDepartment === "string" && selectedDepartment !== "Other" ? selectedDepartment : ""}
              onChange={(e) => setValue("department", e.target.value)}
            />
          )}
          {errors.department && <p className="mt-1 text-sm text-red-500">{errors.department.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Designation</label>
          <select
            {...register("designation")}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            onChange={(e) => {
              register("designation").onChange(e);
              setDesignationCustom(e.target.value === "Other");
              if (e.target.value !== "Other") {
                setValue("designation", e.target.value);
              }
            }}
          >
            <option value="">Select designation</option>
            {designationOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {designationCustom && (
            <input
              type="text"
              placeholder="Enter custom designation"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={typeof selectedDesignation === "string" && selectedDesignation !== "Other" ? selectedDesignation : ""}
              onChange={(e) => setValue("designation", e.target.value)}
            />
          )}
          {errors.designation && <p className="mt-1 text-sm text-red-500">{errors.designation.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Role</label>
          <select {...register("role")} className="w-full rounded-lg border border-slate-300 px-3 py-2">
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.role && <p className="mt-1 text-sm text-red-500">{errors.role.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
          <select {...register("status")} className="w-full rounded-lg border border-slate-300 px-3 py-2">
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          {errors.status && <p className="mt-1 text-sm text-red-500">{errors.status.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
          <input
            type="password"
            {...register("password")}
            placeholder="Leave blank to auto-generate"
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
        </div>
      </div>

      <button type="submit" disabled={isSubmitting} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
        {isSubmitting ? "Saving..." : "Update User"}
      </button>
    </form>
  );
};

export default UserForm;
