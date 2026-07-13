import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createCourseWork, getCourseWork, gradeCourseWorkSubmission, type CourseWorkItem } from "../api/courses.api";

interface Props {
  courses: Array<{ id: number; title: string; instructorId?: number; assignmentStatus?: string; progressPercentage?: number }>;
  assignments?: Array<{ courseId: number; userRole?: string; progressPercentage?: number; status?: string }>;
  certificates?: Array<{ courseId?: number; status?: string }>;
}

export default function InstructorWorkspace({ courses, assignments = [], certificates = [] }: Props) {
  const [workItems, setWorkItems] = useState<CourseWorkItem[]>([]);
  const [form, setForm] = useState({ courseId: "", title: "", description: "", dueDate: "", attachment: null as File | null });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadWork = async () => {
    try {
      setLoading(true);
      const data = await getCourseWork();
      setWorkItems(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to load instructor workspace.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWork();
  }, []);

  const pendingSubmissions = useMemo(() => workItems.flatMap((item) => item.submissions || []).filter((submission) => submission.status !== "GRADED"), [workItems]);

  const certifiedCourseIds = useMemo(() => new Set(certificates.filter((certificate) => certificate.status === "ISSUED").map((certificate) => certificate.courseId)), [certificates]);

  const visibleCourses = useMemo(() => {
    return courses.filter((course) => !certifiedCourseIds.has(course.id)).map((course) => {
      const courseAssignments = assignments.filter((assignment) => assignment.courseId === course.id && assignment.userRole === "EMPLOYEE");
      const hasAssignedLearners = courseAssignments.length > 0;
      const hasProgress = courseAssignments.some((assignment) => (assignment.progressPercentage ?? 0) > 0);
      const statusLabel = hasAssignedLearners
        ? hasProgress
          ? "Pending"
          : "Assigned"
        : "Pending";

      return {
        ...course,
        statusLabel,
      };
    });
  }, [assignments, certifiedCourseIds, courses]);

  const visibleWorkItems = useMemo(() => workItems.filter((item) => visibleCourses.some((course) => course.id === item.courseId)), [visibleCourses, workItems]);

  const handleCreateWork = async () => {
    if (!form.courseId || !form.title.trim()) {
      setError("Please choose a course and give the work item a title.");
      return;
    }

    try {
      await createCourseWork({
        courseId: Number(form.courseId),
        title: form.title,
        description: form.description,
        dueDate: form.dueDate || undefined,
        attachment: form.attachment,
      });
      setForm({ courseId: "", title: "", description: "", dueDate: "", attachment: null });
      await loadWork();
      setMessage("Work item created successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to create work item.");
    }
  };

  const handleGrade = async (submissionId: number, grade: string, feedback: string) => {
    try {
      await gradeCourseWorkSubmission(submissionId, { grade, feedback });
      await loadWork();
      setMessage("Submission graded successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to grade submission.");
    }
  };

  return (
    <div className="space-y-6">
      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="bg-emerald-50/60">
          <CardHeader>
            <CardTitle>Instructor workspace</CardTitle>
            <CardDescription>Create assignments and attached files, then review learner submissions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Course</label>
              <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} className="w-full rounded-lg border px-3 py-2">
                <option value="">Select course</option>
                {visibleCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title} {course.statusLabel ? `(${course.statusLabel})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Assignment title" className="w-full rounded-lg border px-3 py-2" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Instructions for learners" className="w-full rounded-lg border px-3 py-2" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Upload file</label>
              <input type="file" onChange={(e) => setForm({ ...form, attachment: e.target.files?.[0] ?? null })} className="w-full rounded-lg border px-3 py-2" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Due date</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
            </div>
            <Button onClick={handleCreateWork} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
              Publish work item
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-emerald-50/60">
          <CardHeader>
            <CardTitle>Pending submissions</CardTitle>
            <CardDescription>{pendingSubmissions.length} learner submissions need review.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingSubmissions.length === 0 ? (
              <p className="text-sm text-slate-600">No pending submissions right now.</p>
            ) : (
              pendingSubmissions.map((submission) => (
                <div key={submission.id} className="rounded-lg border border-slate-200 p-3">
                  <p className="font-medium text-slate-800">{submission.studentName || "Learner"}</p>
                  <p className="text-sm text-slate-600">{submission.submissionText || "No submission text provided."}</p>
                  {submission.attachmentPath ? (
                    <a href={submission.attachmentPath} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-sm font-medium text-emerald-700 underline">
                      Open submitted file
                    </a>
                  ) : null}
                  <div className="mt-2 flex gap-2">
                    <input id={`grade-${submission.id}`} placeholder="Grade" className="w-full rounded-lg border px-3 py-2" />
                    <input id={`feedback-${submission.id}`} placeholder="Feedback" className="w-full rounded-lg border px-3 py-2" />
                  </div>
                  <Button
                    className="mt-2"
                    variant="outline"
                    onClick={() => {
                      const gradeInput = document.getElementById(`grade-${submission.id}`) as HTMLInputElement | null;
                      const feedbackInput = document.getElementById(`feedback-${submission.id}`) as HTMLInputElement | null;
                      if (gradeInput && feedbackInput) {
                        handleGrade(submission.id, gradeInput.value, feedbackInput.value);
                      }
                    }}
                  >
                    Grade
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="text-lg font-semibold text-slate-900">Your teaching courses</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {visibleCourses.length === 0 ? (
              <p className="text-sm text-slate-600">No active teaching courses right now.</p>
            ) : (
              visibleCourses.map((course) => (
                <div key={course.id} className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                  <span className="font-medium">{course.title}</span>
                  <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs">{course.statusLabel}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <h3 className="text-xl font-semibold text-slate-900">Assigned course work</h3>
        {loading ? (
          <p className="text-sm text-slate-600">Loading workspace...</p>
        ) : (
          visibleWorkItems.map((item) => (
            <Card key={item.id} className="bg-emerald-50/60">
              <CardHeader>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.courseTitle}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-slate-600">{item.description || "No description provided."}</p>
                {item.attachmentName ? (
                  <p className="text-sm text-slate-500">
                    Attachment: {item.attachmentName}
                    {item.attachmentPath ? (
                      <>
                        {" "}
                        <a href={item.attachmentPath} target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">
                          View file
                        </a>
                      </>
                    ) : null}
                  </p>
                ) : null}
                <p className="text-sm text-slate-500">Due: {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : "No due date"}</p>
                {item.submissions && item.submissions.length > 0 ? (
                  <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                    {item.submissions.map((submission) => (
                      <div key={submission.id} className="rounded-lg bg-slate-50 p-2">
                        <p className="text-sm font-medium">{submission.studentName || "Learner"}</p>
                        <p className="text-sm text-slate-600">{submission.submissionText || "No content"}</p>
                        {submission.attachmentPath ? (
                          <a href={submission.attachmentPath} target="_blank" rel="noreferrer" className="mt-1 inline-flex text-sm font-medium text-emerald-700 underline">
                            Open submitted file
                          </a>
                        ) : null}
                        <p className="text-xs text-slate-500">Status: {submission.status} • Grade: {submission.grade || "Pending"}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No submissions yet.</p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
