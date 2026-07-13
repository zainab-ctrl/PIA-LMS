import {
  createBrowserRouter,
  Navigate,
} from "react-router-dom";


import DashboardLayout from "../layouts/DashboardLayout";
import AuthLayout from "../layouts/AuthLayout";


import DashboardPage from "../features/dashboard/pages/DashboardPage";
import UsersPage from "../features/users/pages/UsersPage";
import CreateUserPage from "../features/users/pages/CreateUserPage";
import EditUserPage from "../features/users/pages/EditUserPage";
import CoursesPage from "../features/courses/pages/CoursesPage";
import CertificatesPage from "../features/certificates/pages/CertificatesPage";
import ReportsPage from "../features/reports/pages/ReportsPage";
import SettingsPage from "../features/settings/pages/SettingsPage";
import ProfilePage from "../features/profile/pages/ProfilePage";


import LoginPage from "../features/auth/pages/LoginPage";
import ForgotPasswordPage from "@/features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/features/auth/pages/ResetPasswordPage";

import ProtectedRoute from "@/routes/ProtectedRoute";
import RoleGuard from "@/routes/RoleGuard";
import NotificationsPage from "@/features/notifications/pages/NotificationsPage";


export const router =
createBrowserRouter([
{
  path:"/",
  element:<AuthLayout/>,
  children:[

    {
      index:true,
      element:<LoginPage/>
    },


    {
      path:"login",
      element:<LoginPage/>
    },


  ],
},
{
  path:"/",
  element:(
    <ProtectedRoute>
      <DashboardLayout/>
    </ProtectedRoute>
  ),
  children:[
    {
      index:true,
      element:<Navigate to="/dashboard" replace />
    },
    {
      path:"dashboard",
      element:<DashboardPage/>
    },
    {
      path:"users",
      element:(
        <RoleGuard
          allowedRoles={[
            "ADMIN"
          ]}>
          <UsersPage/>
        </RoleGuard>
      )
    },
    {
      path:"users/new",
      element:(
        <RoleGuard
          allowedRoles={[
            "ADMIN"
          ]}>
          <CreateUserPage/>
        </RoleGuard>
      )
    },
    {
      path:"users/:id/edit",
      element:(
        <RoleGuard
          allowedRoles={[
            "ADMIN"
          ]}>
          <EditUserPage/>
        </RoleGuard>
      )
    },
    {
      path:"courses",
      element:(
        <RoleGuard
          allowedRoles={[
            "ADMIN",
            "HR",
            "INSTRUCTOR",
            "EMPLOYEE"
          ]}>
          <CoursesPage/>
        </RoleGuard>
      )
    },
    {
      path:"notifications",
      element:(
        <RoleGuard
          allowedRoles={[
            "ADMIN",
            "HR",
            "INSTRUCTOR",
            "EMPLOYEE"
          ]}>
          <NotificationsPage/>
        </RoleGuard>
      )
    },
    {
      path:"certificates",
      element:(
        <RoleGuard
          allowedRoles={[
            "ADMIN",
            "HR",
            "INSTRUCTOR",
            "EMPLOYEE"
          ]}>
          <CertificatesPage/>
        </RoleGuard>
      )
    },
    {
      path:"reports",
      element:(
        <RoleGuard
          allowedRoles={[
            "ADMIN"
          ]}>
          <ReportsPage/>
        </RoleGuard>
      )
    },
    {
      path:"settings",
      element: <SettingsPage/>
    },
    {
      path:"forgot-password",
      element:<ForgotPasswordPage/>
    },
    {
      path:"reset-password",
      element:<ResetPasswordPage/>
    },
    {
      path:"profile",
      element:<ProfilePage/>
    },
  ],
},
{
  path:"*",
  element:(
    <div className="
      min-h-screen
      flex
      items-center
      justify-center
      text-3xl
      font-bold
    ">
      404 - Page Not Found
    </div>
  )
}
]);