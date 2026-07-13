import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminResetPassword, changePassword } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";

export default function SettingsPage() {
  const { user } = useAuth();
  
  // States for Admin Password Reset
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  
  // States for Personal Password Change
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  // Status message states
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  // Handle Admin resetting another user's password
  const handleResetPassword = async () => {
    setMessage(null);
    setError(null);

    if (!email.trim() || !newPassword.trim()) {
      setError("Please enter the account email and a new password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await adminResetPassword({ email, password: newPassword });
      setMessage(res.message);
      setEmail("");
      setNewPassword("");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to reset the password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle user changing their own password
  const handlePasswordChange = async () => {
    setMessage(null);
    setError(null);

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await changePassword({ 
        currentPassword: passwordForm.currentPassword, 
        newPassword: passwordForm.newPassword 
      });
      setMessage(res.message);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to change password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 ">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-600">Manage account security and application behavior.</p>
      </div>

      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {/* Personal Change Password Section - Visible to All Roles */}
      <Card className="border-emerald-100 bg-emerald-50/60 shadow-sm">
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Update your account password to maintain security.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input 
            type="password" 
            placeholder="Current password" 
            value={passwordForm.currentPassword} 
            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} 
          />
          <Input 
            type="password" 
            placeholder="New password" 
            value={passwordForm.newPassword} 
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} 
          />
          <Input 
            type="password" 
            placeholder="Confirm new password" 
            value={passwordForm.confirmPassword} 
            onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} 
          />
          <Button onClick={handlePasswordChange} disabled={isSubmitting} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
            {isSubmitting ? "Updating..." : "Update Password"}
          </Button>
        </CardContent>
      </Card>

      {/* Admin Management Section - ONLY Visible to Admins */}
      {isAdmin && (
        <Card className="border-emerald-100 bg-emerald-50/60 shadow-sm">
          <CardHeader>
            <CardTitle>Reset a user password</CardTitle>
            <CardDescription>
              Administrators can update a user’s password directly from here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              type="email"
              placeholder="Enter account email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Input
              type="password"
              placeholder="Set a new password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
            <Button onClick={handleResetPassword} disabled={isSubmitting} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
              {isSubmitting ? "Resetting..." : "Reset Password"}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}