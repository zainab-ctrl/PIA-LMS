import { Outlet } from "react-router-dom";
import logo from "@/assets/pia-logo.svg";

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col items-center justify-center bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 p-12 text-white">
        <img
          src={logo}
          alt="PIA"
          className="mb-8 h-32 w-32 rounded-full bg-white p-3 shadow-xl"
        />

        <h1 className="text-5xl font-bold tracking-wide">
          PIA LMS
        </h1>

        <p className="mt-6 max-w-md text-center text-lg text-emerald-100">
          Pakistan International Airlines Learning Management System
        </p>

      </div>

      {/* Right Panel */}
      <div className="flex items-center justify-center bg-slate-100 p-6">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}