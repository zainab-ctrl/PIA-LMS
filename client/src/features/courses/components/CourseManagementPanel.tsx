import { Button } from "@/components/ui/button";

interface CourseFormValues {
  title: string;
  category: string;
  description: string;
  lessonsCount: number;
  instructorId: string;
}

interface AssignFormValues {
  userId: string;
  courseId: string;
}

interface Props {
  form: CourseFormValues;
  setForm: (value: CourseFormValues) => void;
  assignForm: AssignFormValues;
  setAssignForm: (value: AssignFormValues) => void;
  users: Array<{ id: number; name: string; role: string }>;
  instructors: Array<{ id: number; name: string }>;
  courses: Array<{ id: number; title: string }>;
  onCreate: () => void;
  onAssign: () => void;
  saving: boolean;
  assigning: boolean;
  isHrOrAdmin: boolean;
}

export default function CourseManagementPanel({
  form,
  setForm,
  assignForm,
  setAssignForm,
  users,
  instructors,
  courses,
  onCreate,
  onAssign,
  saving,
  assigning,
  isHrOrAdmin,
}: Props) {
  if (!isHrOrAdmin) return null;

  return (
    <div className="grid gap-4 rounded-xl border border-slate-200 bg-emerald-50/60  p-4 md:grid-cols-2">
      <div className="space-y-2">
        <h3 className="font-semibold text-slate-900">Create a course</h3>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Course title"
          className="w-full rounded-lg border px-3 py-2"
        />
        <input
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          placeholder="Category"
          className="w-full rounded-lg border px-3 py-2"
        />
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Description"
          className="w-full rounded-lg border px-3 py-2"
        />
        <input
          type="number"
          value={form.lessonsCount}
          onChange={(e) => setForm({ ...form, lessonsCount: Number(e.target.value) })}
          placeholder="Lessons"
          className="w-full rounded-lg border px-3 py-2"
        />
        <select
          value={form.instructorId || ""}
          onChange={(e) => setForm({ ...form, instructorId: e.target.value })}
          className="w-full rounded-lg border px-3 py-2"
        >
          <option value="">Assign to instructor (optional)</option>
          {instructors.map((instructor) => (
            <option key={instructor.id} value={instructor.id}>
              {instructor.name}
            </option>
          ))}
        </select>
        <Button onClick={onCreate} disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
          {saving ? "Creating..." : "Create Course"}
        </Button>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold text-slate-900">Assign course to a learner</h3>
        <select
          value={assignForm.userId}
          onChange={(e) => setAssignForm({ ...assignForm, userId: e.target.value })}
          className="w-full rounded-lg border px-3 py-2"
        >
          <option value="">Select learner</option>
          {users
            .filter((item) => item.role === "EMPLOYEE" || item.role === "INSTRUCTOR")
            .map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.role})
              </option>
            ))}
        </select>
        <select
          value={assignForm.courseId}
          onChange={(e) => setAssignForm({ ...assignForm, courseId: e.target.value })}
          className="w-full rounded-lg border px-3 py-2"
        >
          <option value="">Select course</option>
          {courses.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
        <Button className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700" onClick={onAssign} disabled={assigning} variant="outline">
          {assigning ? "Assigning..." : "Assign"}
        </Button>
      </div>
    </div>
  );
}
