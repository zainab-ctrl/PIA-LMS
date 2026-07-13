import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import UsersTable from "../components/UsersTable";
import { useUsers } from "../hooks/useUsers";

export default function UsersPage() {
  const navigate = useNavigate();
  const { data, isLoading, error, deleteUser } = useUsers();

  const users = useMemo(() => data ?? [], [data]);

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm("Delete this user?");
    if (!confirmed) return;

    try {
      await deleteUser(id);
    } catch (error) {
      console.error(error);
      alert("Unable to delete user");
    }
  };

  if (isLoading) {
    return <p>Loading users...</p>;
  }

  if (error) {
    return <p>Failed to load users.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Users</h1>
          <p className="text-sm text-slate-600">Manage employee accounts and permissions.</p>
        </div>
        <button onClick={() => navigate("/users/new")} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
          Add User
        </button>
      </div>

      <UsersTable 
        users={users}
        onEdit={(user) => navigate(`/users/${user.id}/edit`)}
        onDelete={(id) => handleDelete(id)}
        
      />
    </div>
  );
}