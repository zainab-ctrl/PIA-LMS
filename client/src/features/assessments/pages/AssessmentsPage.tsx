import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const assessments = [
  { title: "Safety Quiz", status: "Completed", score: "92/100" },
  { title: "Leadership Review", status: "In Progress", score: "Pending" },
  { title: "Customer Service Assessment", status: "Scheduled", score: "Upcoming" },
];

export default function AssessmentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Assessments</h1>
        <p className="text-sm text-slate-600">Review training assessments and results.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {assessments.map((assessment) => (
          <Card key={assessment.title}>
            <CardHeader>
              <CardTitle>{assessment.title}</CardTitle>
              <CardDescription>{assessment.status}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-600">Score: {assessment.score}</p>
              <Button variant="outline" className="w-full">View Details</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}