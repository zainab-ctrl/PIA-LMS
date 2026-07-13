import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const departments = [
  { name: "Operations", members: 42, lead: "Amina Khan" },
  { name: "Finance", members: 19, lead: "Bilal Rehman" },
  { name: "Customer Service", members: 37, lead: "Sara Ali" },
];

export default function DepartmentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Departments</h1>
        <p className="text-sm text-slate-600">Overview of department teams and contacts.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {departments.map((department) => (
          <Card key={department.name}>
            <CardHeader>
              <CardTitle>{department.name}</CardTitle>
              <CardDescription>Department head: {department.lead}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600">{department.members} active members</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}