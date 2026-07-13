import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const roles = [
  { name: "Administrator", access: "Full system access" },
  { name: "HR Manager", access: "Employee and training management" },
  { name: "Employee", access: "Course and profile access" },
];

export default function RolesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Roles</h1>
        <p className="text-sm text-slate-600">Review role-based access levels for the platform.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {roles.map((role) => (
          <Card key={role.name}>
            <CardHeader>
              <CardTitle>{role.name}</CardTitle>
              <CardDescription>{role.access}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">Can assign content, manage approvals, and monitor reports.</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}