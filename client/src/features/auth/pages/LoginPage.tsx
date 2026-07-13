import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { loginSchema, type LoginForm } from "../schema";
import { login } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const auth = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      const res = await login(data);

      const allowedRoles = ["ADMIN", "HR", "INSTRUCTOR", "EMPLOYEE"];

      if (!allowedRoles.includes(res.user.role)) {
        alert("Your role does not have access to the dashboard.");
        return;
      }

      auth.login(res.token, res.user, res.refreshToken);
      window.location.href = "/dashboard";
    } catch (error: any) {
      console.error(error);
      const message = error?.response?.data?.message || "Invalid email or password";
      alert(message);
    }
  };

  return (
    <Card className="shadow-xl border-0">
      <CardHeader>
        <CardTitle className="text-center text-3xl font-bold text-emerald-700">
          Sign In
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Email</label>

            <Input type="email" placeholder="example@pia.aero" {...register("email")} />

            {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Password</label>

            <Input type="password" placeholder="********" {...register("password")} />

            {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full bg-emerald-600 hover:bg-emerald-800">
            {isSubmitting ? "Signing In..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-8 border-t pt-5 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Pakistan International Airlines.
        </div>
      </CardContent>
    </Card>
  );
}