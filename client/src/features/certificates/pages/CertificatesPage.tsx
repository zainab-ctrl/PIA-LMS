import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { getCertificates, issueCertificate, type CertificateItem } from "../api/certificates.api";
import { getUsers } from "@/features/users/services/user.service";
import { getAssignments, getCourses, type CourseAssignmentItem, type CourseItem } from "@/features/courses/api/courses.api";

export default function CertificatesPage() {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<CourseAssignmentItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [form, setForm] = useState({ userId: "", courseId: "", title: "" });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [issuing, setIssuing] = useState(false);
  const canIssueCertificates = user?.role === "INSTRUCTOR";
  // const isInstructor = user?.role === "INSTRUCTOR";

  const loadData = async () => {
    try {
      const [certData, userData, assignmentData, courseData] = await Promise.all([getCertificates(), getUsers(), getAssignments(), getCourses()]);
      setCertificates(certData);
      setUsers(userData);
      setAssignments(assignmentData);
      setCourses(courseData);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || "Unable to load certificates.");
    }
  };

  useEffect(() => { loadData(); }, []);

  const instructorCourseIds = new Set(courses.filter((course) => course.instructorId === user?.id).map((course) => course.id));
  const selectedAssignments = assignments.filter((item) => {
    const isMatchingUser = item.userId === Number(form.userId);
    const isCompleted = item.status === "COMPLETED" || item.progressPercentage >= 100;
    const isInstructorCourse = user?.role !== "INSTRUCTOR" || instructorCourseIds.has(item.courseId);
    return isMatchingUser && isCompleted && isInstructorCourse;
  });

  const handleUserChange = (value: string) => {
    setForm({ userId: value, courseId: "", title: "" });
  };

  const handleIssue = async () => {
    if (!form.userId || !form.courseId || !form.title.trim()) {
      setError("Please select a user, choose a completed course, and provide a title.");
      return;
    }

    setIssuing(true);
    setMessage(null);
    setError(null);

    try {
      await issueCertificate({ userId: Number(form.userId), courseId: Number(form.courseId), title: form.title });
      setForm({ userId: "", courseId: "", title: "" });
      await loadData();
      setMessage("Certificate issued successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to issue the certificate.");
    } finally {
      setIssuing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Certificates</h1>
          <p className="text-sm text-slate-600">Track the achievements and learning status</p>
        </div>
      </div>

      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {canIssueCertificates && (
        <div className="border border-black rounded-xl bg-emerald-50/60 shadow-sm p-4 space-y-2">
          <h3 className="font-semibold text-slate-900">Issue certificate</h3>
          <select value={form.userId} onChange={(e) => handleUserChange(e.target.value)} className="w-full rounded-lg border px-3 py-2">
            <option value="">Select employee</option>
            {users.filter((item) => item.role === "EMPLOYEE").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className="w-full rounded-lg border px-3 py-2" disabled={!form.userId}>
            <option value="">Select completed course</option>
            {selectedAssignments.map((item) => <option key={item.courseId} value={item.courseId}>{item.courseTitle}</option>)}
          </select>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Certificate title" className="w-full rounded-lg border px-3 py-2" />
          <Button onClick={handleIssue} disabled={issuing} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
            {issuing ? "Issuing..." : "Issue Certificate"}
          </Button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {certificates.map((certificate) => (
          <Card key={certificate.id} className="border-emerald-100 bg-emerald-50/60 shadow-sm">
            <CardHeader>
              <CardTitle>{certificate.title}</CardTitle>
              <CardDescription>{certificate.courseTitle || "Training certificate"}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-600">Completion recognized by the training department.</p>
              {certificate.userName && <p className="text-sm text-slate-600">Employee: {certificate.userName}</p>}
              <p className="text-sm font-medium text-emerald-600">{certificate.status}</p>
              <p className="text-xs text-slate-500">Issued: {certificate.issuedAt || "Pending"}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}