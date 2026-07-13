import type { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";


interface Props {
  allowedRoles: string[];
  children: ReactNode;
}


export default function RoleGuard({
  allowedRoles,
  children,
}: Props) {

  const { user } = useAuth();


  if (
    !user ||
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to="/unauthorized"
        replace
      />
    );
  }


  return children;
}