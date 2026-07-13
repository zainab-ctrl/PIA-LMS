import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import UserForm from "../components/UserForm";
import { useUsers } from "../hooks/useUsers";
import type { UserFormData } from "../schema";

const CreateUserPage = () => {
  const navigate = useNavigate();
  const { createUser, isCreating } = useUsers();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const getErrorMessage = (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data;

      if (typeof responseData === "string") {
        return responseData;
      }

      if (responseData && typeof responseData === "object") {
        return (
          (responseData as { message?: string; error?: string }).message ||
          (responseData as { message?: string; error?: string }).error ||
          error.message
        );
      }

      return error.message;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return "An unexpected error occurred while creating the user.";
  };

  const handleSubmit = async (data: UserFormData) => {
    setSubmitError(null);

    try {
      await createUser(data);
      navigate("/users");
    } catch (error) {
      console.error(error);
      setSubmitError(`Unable to create user. ${getErrorMessage(error)}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Create User</h1>
        <p className="text-sm text-slate-600">Add a new team member and assign their role.</p>
      </div>

      {submitError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Could not create user</p>
          <p className="mt-1">{submitError}</p>
        </div>
      )}

      <UserForm onSubmit={handleSubmit} isSubmitting={isCreating} />
    </div>
  );
};

export default CreateUserPage;
