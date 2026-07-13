import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import UserForm from "../components/UserForm";
import { useUsers } from "../hooks/useUsers";
import type { UserFormData } from "../schema";
import type { User } from "../types";

const EditUserPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getUserById, updateUser, isUpdating } = useUsers();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getUserById(Number(id));
        setUser(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadUser();
    }
  }, [id, getUserById]);

  const handleSubmit = async (data: UserFormData) => {
    setSubmitError(null);

    try {
      await updateUser({ id: Number(id), user: data });
      navigate("/users");
    } catch (error) {
      console.error(error);
      if (axios.isAxiosError(error)) {
        setSubmitError(error.response?.data?.message || error.message);
      } else {
        setSubmitError("Unable to update user");
      }
    }
  };

  if (loading) {
    return <p>Loading user...</p>;
  }

  if (!user) {
    return <p>User not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Edit User</h1>
        <p className="text-sm text-slate-600">Update the selected user details.</p>
      </div>

      {submitError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{submitError}</div>
      )}

      <UserForm defaultValues={user} onSubmit={handleSubmit} isSubmitting={isUpdating} />
    </div>
  );
};

export default EditUserPage;