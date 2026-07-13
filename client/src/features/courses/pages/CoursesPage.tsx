import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { assignCourse, createCourse, deleteCourse, getAssignments, getCourseWork, getCourses, submitCourseWork, updateCourse, updateCourseProgress, type CourseAssignmentItem, type CourseItem, type CourseWorkItem } from "../api/courses.api";
import { getUsers } from "@/features/users/services/user.service";
import { getCertificates, type CertificateItem } from "@/features/certificates/api/certificates.api";
import CourseManagementPanel from "../components/CourseManagementPanel";
import CoursesCatalog from "../components/CoursesCatalog";
import AssignedCoursesPanel from "../components/AssignedCoursesPanel";
import InstructorWorkspace from "../components/InstructorWorkspace";

export default function CoursesPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const searchQuery = (searchParams.get("search") || "").trim().toLowerCase();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [assignments, setAssignments] = useState<CourseAssignmentItem[]>([]);
  const [workItems, setWorkItems] = useState<CourseWorkItem[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [form, setForm] = useState({ title: "", category: "", description: "", lessonsCount: 6, instructorId: "" });
  const [assignForm, setAssignForm] = useState({ userId: "", courseId: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [submittingWork, setSubmittingWork] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isAdmin = user?.role === "ADMIN";
  const isInstructor = user?.role === "INSTRUCTOR";
  const isHr = user?.role === "HR";
  const isHrOrAdmin = isAdmin || isHr;
  const canCreateAndAssignCourses = isHr;
  const canViewCatalog = Boolean(user?.role);

  const loadData = async () => {
    try {
      const [courseData, assignmentData, workData, userData, certificateData] = await Promise.all([
        getCourses(),
        getAssignments(),
        getCourseWork(),
        isHrOrAdmin ? getUsers() : Promise.resolve([]),
        isInstructor ? getCertificates() : Promise.resolve([]),
      ]);
      setCourses(courseData);
      setAssignments(assignmentData);
      setWorkItems(workData);
      setUsers(userData);
      setCertificates(certificateData);
    } catch (err: any) {
      console.error(err);
      setError(err?.response?.data?.message || "Unable to load course data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isHrOrAdmin]);

  const filteredCourses = courses.filter((course) => {
    if (!searchQuery) return true;
    return [course.title, course.category, course.description]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(searchQuery);
  });

  const filteredAssignments = assignments.filter((assignment) => {
    if (!searchQuery) return true;
    return [assignment.courseTitle, assignment.userName, assignment.userRole]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(searchQuery);
  });

  const handleCreateCourse = async () => {
    if (!form.title.trim() || !form.category.trim() || !form.description.trim()) {
      setError("Please fill in the title, category, and description.");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await createCourse({
        title: form.title,
        category: form.category,
        description: form.description,
        lessonsCount: Number(form.lessonsCount) || 0,
        instructorId: form.instructorId ? Number(form.instructorId) : undefined,
      });
      setForm({ title: "", category: "", description: "", lessonsCount: 6, instructorId: "" });
      await loadData();
      setMessage("Course created successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to create the course.");
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async (courseIdOverride?: number) => {
    const userId = Number(assignForm.userId);
    const courseId = courseIdOverride ?? Number(assignForm.courseId);

    if (!userId || !courseId) {
      setError("Please select a user and a course before assigning.");
      return;
    }

    setAssigning(true);
    setError(null);
    setMessage(null);

    try {
      await assignCourse({ userId, courseId });
      setAssignForm({ userId: "", courseId: "" });
      await loadData();
      setMessage("Course assigned successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to assign the course.");
    } finally {
      setAssigning(false);
    }
  };

  const handleProgress = async (assignmentId: number, progress: number) => {
    if (!assignmentId) {
      setError("This course is not assigned to you yet.");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const currentAssignment = assignments.find((item) => item.id === assignmentId);
      const nextProgress = Math.min(100, Math.max(0, progress));

      if (currentAssignment) {
        setAssignments((prev) => prev.map((item) => item.id === assignmentId ? { ...item, progressPercentage: nextProgress, status: nextProgress >= 100 ? "COMPLETED" : "IN_PROGRESS" } : item));
        setCourses((prev) => prev.map((course) => course.id === currentAssignment.courseId ? { ...course, progressPercentage: nextProgress, assignmentStatus: nextProgress >= 100 ? "COMPLETED" : "IN_PROGRESS" } : course));
      }

      await updateCourseProgress(assignmentId, nextProgress);
      await loadData();
      setMessage("Progress updated successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to update progress.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitWork = async (workId: number, assignmentId: number, submissionText: string, attachmentFile?: File | null) => {
    if (!workId || !assignmentId) {
      setError("This course work is not available for submission yet.");
      return;
    }

    setSubmittingWork(true);
    setError(null);
    setMessage(null);

    try {
      await submitCourseWork({ workId, assignmentId, submissionText, attachment: attachmentFile ?? undefined });
      await loadData();
      setMessage("Work submitted successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to submit work.");
    } finally {
      setSubmittingWork(false);
    }
  };

  const handleEditCourse = async (courseId: number, data: { title: string; category: string; description: string; lessonsCount: number }) => {
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await updateCourse(courseId, data);
      await loadData();
      setMessage("Course updated successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to update the course.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await deleteCourse(courseId);
      await loadData();
      setMessage("Course deleted successfully.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Unable to delete the course.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-600">Loading courses...</p>;

  const visibleAssignments = isInstructor
    ? filteredAssignments.filter((assignment) => assignment.userRole === "EMPLOYEE")
    : filteredAssignments.filter((assignment) => (user?.id ? assignment.userId === user.id : true) && assignment.status !== "COMPLETED");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Courses</h1>
          <p className="text-sm text-slate-600">Track the progress</p>
        </div>
      </div>

      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {canCreateAndAssignCourses ? (
        <CourseManagementPanel
          form={form}
          setForm={setForm}
          assignForm={assignForm}
          setAssignForm={setAssignForm}
          users={users}
          instructors={users.filter((item) => item.role === "INSTRUCTOR")}
          courses={courses}
          onCreate={handleCreateCourse}
          onAssign={() => handleAssign()}
          saving={saving}
          assigning={assigning}
          isHrOrAdmin={canCreateAndAssignCourses}
        />
      ) : null}

      {isInstructor ? <InstructorWorkspace courses={courses} assignments={assignments} certificates={certificates} /> : null}

      {canViewCatalog ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Course catalog</h2>
            <p className="text-sm text-slate-600">All available courses</p>
          </div>
          {searchQuery && filteredCourses.length === 0 ? (
            <p className="text-sm text-slate-600">No courses match your search.</p>
          ) : (
            <CoursesCatalog
              courses={filteredCourses}
              assignments={assignments}
              isHrOrAdmin={isHrOrAdmin}
              onProgress={handleProgress}
              onEdit={handleEditCourse}
              onDelete={handleDeleteCourse}
              saving={saving}
            />
          )}
        </div>
      ) : null}

      {isInstructor || (user?.role === "EMPLOYEE" && assignments.length > 0) ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Assigned courses</h2>
            <p className="text-sm text-slate-600">{isInstructor ? "Manage assigned courses and learner progress." : "Your assigned courses and current progress."}</p>
          </div>
          {searchQuery && visibleAssignments.length === 0 ? (
            <p className="text-sm text-slate-600">No assigned course matches your search.</p>
          ) : (
            <AssignedCoursesPanel
              assignments={visibleAssignments}
              workItems={workItems}
              onSubmitWork={handleSubmitWork}
              submitting={submittingWork}
              currentRole={user?.role}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}