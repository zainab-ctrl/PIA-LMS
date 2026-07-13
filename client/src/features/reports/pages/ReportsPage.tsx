import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAssignments, type CourseAssignmentItem } from "@/features/courses/api/courses.api";
import { getCourses } from "@/features/courses/api/courses.api";
import { getUsers } from "@/features/users/services/user.service";
import { getDashboardData, type DashboardData } from "@/features/dashboard/api/dashboard.api";

interface ReportSummary {
  dashboard: DashboardData | null;
  courses: number;
  assignments: number;
  users: number;
  completedAssignments: number;
}

export default function ReportsPage() {
  const location = useLocation();
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReport = async () => {
      try {
        const [dashboard, courses, assignments, users] = await Promise.all([
          getDashboardData(),
          getCourses(),
          getAssignments(),
          getUsers(),
        ]);

        setReport({
          dashboard,
          courses: courses.length,
          assignments: assignments.length,
          users: users.length,
          completedAssignments: assignments.filter((item: CourseAssignmentItem) => item.progressPercentage >= 100).length,
        });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadReport();
  }, []);

  const exportReport = () => {
    if (!report) return;

    const rows = [
      ["Metric", "Value"],
      ["Role", report.dashboard?.role || "N/A"],
      ["Courses", String(report.courses)],
      ["Assignments", String(report.assignments)],
      ["Users", String(report.users)],
      ["Completed Assignments", String(report.completedAssignments)],
    ];

    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pia-lms-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <p className="text-sm text-slate-600">Generating report...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-600">Monitor training performance and operational metrics.</p>
          {location.search.includes("generated") && <p className="mt-2 text-sm text-emerald-600">Report generated from the dashboard action.</p>}
        </div>
        <Button onClick={exportReport} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
          Export Data
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-emerald-50/60">
          <CardHeader>
            <CardTitle>Courses</CardTitle>
            <CardDescription>Available learning content</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-slate-900">{report?.courses ?? 0}</p>
          </CardContent>
        </Card>

        <Card className="bg-emerald-50/60">
          <CardHeader>
            <CardTitle>Assignments</CardTitle>
            <CardDescription>Tracked course assignments</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-slate-900">{report?.assignments ?? 0}</p>
          </CardContent>
        </Card>

        <Card className="bg-emerald-50/60">
          <CardHeader>
            <CardTitle>Completion</CardTitle>
            <CardDescription>Completed learner assignments</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold text-slate-900">{report?.completedAssignments ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-emerald-50/60">
        <CardHeader>
          <CardTitle>Export summary</CardTitle>
          <CardDescription>Download a CSV with the current report snapshot.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-700">
          <p>Role: {report?.dashboard?.role || "N/A"}</p>
          <p>Users registered: {report?.users ?? 0}</p>
          <p>Courses available: {report?.courses ?? 0}</p>
          <p>Assignments tracked: {report?.assignments ?? 0}</p>
        </CardContent>
      </Card>
    </div>
  );
}