import { z } from "zod";

const emailRegex = /^[A-Za-z0-9._%+-]+@(?:pia\.aero)$/i;

export const userSchema = z.object({
  employeeId: z
    .string()
    .min(3, "Employee ID is required"),

  name: z
    .string()
    .min(3, "Name is required"),

  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .regex(emailRegex, "Email must use a valid PIA domain (e.g. example@pia.aero)"),

  department: z
    .string()
    .min(2, "Department is required"),

  designation: z
    .string()
    .min(2, "Designation is required"),

  role: z.enum([
    "ADMIN",
    "HR",
    "INSTRUCTOR",
    "EMPLOYEE",
  ]),

  status: z.enum([
    "ACTIVE",
    "INACTIVE",
  ]),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional()
    .or(z.literal("")),
});


export type UserFormData =
  z.infer<typeof userSchema>;