export type UserRole =
  | "ADMIN"
  | "HR"
  | "INSTRUCTOR"
  | "EMPLOYEE";

export type UserStatus =
  | "ACTIVE"
  | "INACTIVE";

export interface User {
  id: number;
  employeeId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  role: UserRole;
  status: UserStatus;
  coursesAssigned: number;
  certificates: number;
  createdAt: string;
  address?: string;
  contactNumber?: string;
  contactnumber?: string | number;
  passwordHash?: string;
}