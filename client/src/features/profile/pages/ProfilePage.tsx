import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getProfile, updateProfile } from "@/services/auth.service";

export default function ProfilePage() {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Keep form state initialized empty
  const [form, setForm] = useState({ 
    name: "", 
    email: "", 
    department: "", 
    designation: "", 
    address: "", 
    contactNumber: "" 
  });

  const mapProfileToForm = (user: any) => ({
    name: user?.name || user?.Name || "",
    email: user?.email || user?.Email || "",
    department: user?.department || user?.Department || "",
    designation: user?.designation || user?.Designation || "",
    address: user?.address ?? user?.Address ?? "",
    contactNumber: user?.contactNumber ?? user?.ContactNumber ?? user?.contactnumber ?? "",
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await getProfile();
        setProfile(res.user);
        setForm(mapProfileToForm(res.user));
      } catch (err) {
        console.error(err);
        setError("Unable to load profile data.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await updateProfile({ address: form.address, contactNumber: form.contactNumber });
      setProfile(res.user);
      login(
        localStorage.getItem("token") || "",
        { ...(user as any), ...res.user },
        localStorage.getItem("refreshToken") || undefined
      );
      setMessage("Profile updated successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-6">Loading profile...</p>;
  if (!profile) return <p className="p-6">Profile not available.</p>;

  return (
    <main className="space-y-6 ">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-600">Manage your account details.</p>
      </header>

      {message && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="space-y-6 rounded-xl border border-black bg-emerald-50/60 p-6 shadow-sm">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{profile.name}</h2>
            <p className="text-sm text-slate-600">Employee ID: {profile.employeeId}</p>
            <span className="mt-2 inline-block rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">{profile.role}</span>
          </div>
          <div className="text-sm text-slate-600">
            <p>{profile.department}</p>
            <p>{profile.designation}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Full Name</label>
            <input value={form.name} disabled className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input value={form.email} disabled className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Department</label>
            <input value={form.department} disabled className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Designation</label>
            <input value={form.designation} disabled className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Contact Number</label>
            <input value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="button" onClick={handleSave} disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </main>
  );
}