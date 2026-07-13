import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import type { CourseItem } from "../api/courses.api";

interface Props {
  courses: CourseItem[];
  assignments?: Array<{ id: number; userId: number; userName: string; userRole: string; courseId: number; progressPercentage: number; status?: string }>;
  isHrOrAdmin: boolean;
  onProgress: (assignmentId: number, progress: number) => void;
  onEdit: (courseId: number, data: { title: string; category: string; description: string; lessonsCount: number }) => Promise<void>;
  onDelete: (courseId: number) => Promise<void>;
  saving: boolean;
}

export default function CoursesCatalog({ courses, assignments = [], isHrOrAdmin, onProgress, onEdit, onDelete, saving }: Props) {
  const { user } = useAuth();
  const isInstructor = user?.role === "INSTRUCTOR";
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ title: "", category: "", description: "", lessonsCount: 0 });
  const [expandedLearnerSelect, setExpandedLearnerSelect] = useState<Record<number, boolean>>({});
  const [selectedLearnerAssignment, setSelectedLearnerAssignment] = useState<Record<number, number | null>>({});

  const startEdit = (course: CourseItem) => {
    setEditingCourseId(course.id);
    setEditForm({
      title: course.title,
      category: course.category,
      description: course.description,
      lessonsCount: course.lessonsCount,
    });
  };

  const handleSaveEdit = async (courseId: number) => {
    await onEdit(courseId, editForm);
    setEditingCourseId(null);
  };

  const handleDelete = async (courseId: number) => {
    const confirmed = window.confirm("Delete this course?");
    if (confirmed) {
      await onDelete(courseId);
    }
  };
  if (courses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
        No courses are available in the database yet. Create one from the form above.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => {
        const canManageCourse = isHrOrAdmin || (isInstructor && course.instructorId === user?.id);
        const courseAssignments = assignments.filter((a) => a.courseId === course.id);
        const employees = courseAssignments.filter((a) => a.userRole === "EMPLOYEE");
        const currentUserAssignment = user?.role === "EMPLOYEE"
          ? courseAssignments.find((assignment) => assignment.userId === user.id)
          : undefined;
        const learnerAssignment = currentUserAssignment ?? (courseAssignments.find((a) => a.userRole === "EMPLOYEE") || courseAssignments[0]);
        const multipleLearners = employees.length > 1;
        const displayProgress = learnerAssignment?.progressPercentage ?? course.progressPercentage ?? 0;

        return (
          <Card key={course.id} className="border-emerald-100 bg-emerald-50/60 shadow-sm">
            <CardHeader>
              <CardTitle>{course.title}</CardTitle>
              <CardDescription>{course.category}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {editingCourseId === course.id ? (
                <div className="space-y-2">
                  <input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
                  <input value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
                  <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="min-h-[90px] w-full rounded-lg border px-3 py-2" />
                  <input type="number" value={editForm.lessonsCount} onChange={(e) => setEditForm({ ...editForm, lessonsCount: Number(e.target.value) })} className="w-full rounded-lg border px-3 py-2" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleSaveEdit(course.id)} disabled={saving}>Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingCourseId(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-slate-600">{course.description}</p>
                  {course.instructorName || course.instructorId ? (
                    <div className="rounded-lg border border-slate-200 bg-white p-2">
                      <p className="text-xs text-slate-500">Instructor:</p>
                      <p className="text-sm font-medium text-slate-800">{course.instructorName || `ID: ${course.instructorId}`}</p>
                    </div>
                  ) : null}
                  {employees.length > 0 && (
                    <div className="rounded-lg border border-slate-200 bg-white p-2">
                      <p className="text-xs text-slate-500">Assigned employees:</p>
                      <div className="space-y-1">
                        {employees.map((emp) => (
                          <p key={emp.id} className="text-sm text-slate-700">{emp.userName}</p>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="text-sm text-slate-600">{course.lessonsCount} lessons</div>
                </>
              )}


              {isInstructor && (
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setExpandedLearnerSelect((current) => ({ ...current, [course.id]: !current[course.id] }))}
                    disabled={saving || !courseAssignments.some((assignment) => assignment.userRole === "EMPLOYEE")}
                  >
                    {expandedLearnerSelect[course.id] ? "Hide learner list" : "Select learner"}
                  </Button>

                  {expandedLearnerSelect[course.id] && (
                    <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-2">
                      <select
                        value={selectedLearnerAssignment[course.id] ?? ""}
                        onChange={(event) =>
                          setSelectedLearnerAssignment((current) => ({
                            ...current,
                            [course.id]: event.target.value ? Number(event.target.value) : null,
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      >
                        <option value="">Choose a learner</option>
                        {courseAssignments
                          .filter((assignment) => assignment.userRole === "EMPLOYEE")
                          .map((assignment) => (
                            <option key={assignment.id} value={assignment.id}>
                              {assignment.userName} ({assignment.progressPercentage ?? 0}%)
                            </option>
                          ))}
                      </select>

                      <Button
                        size="sm"
                        onClick={() => {
                          const assignmentId = selectedLearnerAssignment[course.id];
                          if (!assignmentId) return;
                          const learnerAssignment = courseAssignments.find((assignment) => assignment.id === assignmentId);
                          if (!learnerAssignment) return;
                          onProgress(assignmentId, Math.min(100, (learnerAssignment.progressPercentage ?? 0) + 25));
                        }}
                        disabled={saving || !selectedLearnerAssignment[course.id]}
                      >
                        {saving ? "Updating..." : "Mark selected learner"}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
