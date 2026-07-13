export type UserRole = "ADMIN" | "HR" | "INSTRUCTOR" | "EMPLOYEE";
export type UserStatus = "ACTIVE" | "INACTIVE";

export interface User {
  id: number;
  employeeId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  role: UserRole;
  status: UserStatus;
}

export interface LoginResponse {
  token: string;
  user: User;
}