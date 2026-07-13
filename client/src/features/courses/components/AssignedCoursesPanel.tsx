import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CourseAssignmentItem, CourseWorkItem } from "../api/courses.api";

interface Props {
  assignments: CourseAssignmentItem[];
  workItems?: CourseWorkItem[];
  onSubmitWork?: (workId: number, assignmentId: number, submissionText: string, attachmentFile?: File | null) => Promise<void>;
  submitting?: boolean;
  currentRole?: string;
}

interface CourseGroup {
  courseId: number;
  courseTitle: string;
  learners: CourseAssignmentItem[];
}

export default function AssignedCoursesPanel({ assignments, workItems = [], onSubmitWork, submitting = false, currentRole }: Props) {
  const [submissionTextByWork, setSubmissionTextByWork] = useState<Record<number, string>>({});
  const [attachmentByWork, setAttachmentByWork] = useState<Record<number, File | null>>({});
  const isEmployee = currentRole === "EMPLOYEE";
  const isInstructor = currentRole === "INSTRUCTOR";
  const canSubmitWork = isEmployee && Boolean(onSubmitWork);

  const courseGroups = useMemo(() => {
    const map = new Map<number, CourseGroup>();

    if (isInstructor) {
      assignments
        .filter((assignment) => assignment.userRole === "EMPLOYEE")
        .forEach((assignment) => {
          const group = map.get(assignment.courseId) || {
            courseId: assignment.courseId,
            courseTitle: assignment.courseTitle,
            learners: [],
          };

          group.learners.push(assignment);
          map.set(assignment.courseId, group);
        });
    }

    return Array.from(map.values());
  }, [assignments, isInstructor]);

  if (assignments.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
        No course assignments have been created yet.
      </div>
    );
  }

  if (isInstructor) {
    return (
      <div className="space-y-4">
        {courseGroups.map((group) => {
          const courseWork = workItems.filter((item) => item.courseId === group.courseId);
          const employees = group.learners.filter((learner) => learner.userRole === "EMPLOYEE");

          return (
            <div key={group.courseId} className="rounded-xl border bg-emerald-50/60 p-4 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{group.courseTitle}</p>
                  <p className="text-sm text-slate-600">Assigned learners for this course</p>
                </div>
                <div className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">{employees.length} learner(s)</div>
              </div>

              <div className="mt-4 space-y-3">
                {employees.length > 0 ? (
                  employees.map((learner) => (
                    <div key={learner.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <p className="text-sm font-semibold text-slate-900">{learner.userName}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-600">No employees assigned to this course.</p>
                )}
              </div>

              <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
                <h4 className="text-sm font-semibold text-slate-800">Course work and submissions</h4>
                {courseWork.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-600">No work items have been published for this course yet.</p>
                ) : (
                  <div className="mt-3 space-y-4">
                    {courseWork.map((item) => (
                      <div key={item.id} className="rounded-lg border border-slate-200 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                            <p className="text-sm text-slate-600">{item.type}</p>
                          </div>
                          {item.dueDate ? <span className="text-xs text-slate-500">Due {new Date(item.dueDate).toLocaleDateString()}</span> : null}
                        </div>
                        {item.description ? <p className="mt-3 text-sm text-slate-600">{item.description}</p> : null}
                        {item.attachmentName ? <p className="mt-2 text-sm text-slate-500">Attachment: {item.attachmentName}</p> : null}

                        <div className="mt-4 space-y-3">
                          {item.submissions && item.submissions.length > 0 ? (
                            item.submissions.map((submission) => (
                              <div key={submission.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <p className="text-sm font-semibold text-slate-900">{submission.studentName}</p>
                                <p className="text-sm text-slate-600">{submission.submissionText || "No submission text provided."}</p>
                                {submission.attachmentName ? <p className="text-sm text-slate-500">File: {submission.attachmentName}</p> : null}
                                {submission.grade ? <p className="text-sm text-slate-700">Grade: {submission.grade}</p> : null}
                                {submission.feedback ? <p className="text-sm text-slate-700">Feedback: {submission.feedback}</p> : null}
                              </div>
                            ))
                          ) : (
                            <p className="text-sm text-slate-600">No submissions have been received yet.</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4 bg-emerald-50/60 p-4 rounded-xl border shadow-sm">
      {assignments.map((assignment) => {
        const courseWork = workItems.filter((item) => item.courseId === assignment.courseId);

        return (
          <div key={assignment.id} className="rounded-xl border bg-emerald-50/60 p-4 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">{assignment.courseTitle}</p>
                <p className="text-sm text-slate-600">You are assigned to this course.</p>
              </div>
              <div className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                {assignment.progressPercentage}% • {assignment.status === "COMPLETED" || assignment.progressPercentage >= 100 ? "Completed" : assignment.status === "IN_PROGRESS" ? "In progress" : "Pending"}
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {courseWork.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-sm text-slate-600">No work items have been published for this course yet.</p>
                </div>
              ) : (
                courseWork.map((item) => {
                  const existingSubmission = item.submissions?.find((submission) => submission.studentId === assignment.userId);

                  return (
                    <div key={item.id} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                          <p className="text-sm text-slate-600">{item.type}</p>
                        </div>
                        {item.dueDate ? <span className="text-xs text-slate-500">Due {new Date(item.dueDate).toLocaleDateString()}</span> : null}
                      </div>
                      {item.description ? <p className="mt-3 text-sm text-slate-600">{item.description}</p> : null}
                      {item.attachmentName ? (
                        <p className="mt-2 text-sm text-slate-500">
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

                      {existingSubmission ? (
                        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <p className="text-sm font-semibold text-slate-900">Your submission</p>
                          <p className="text-sm text-slate-600">{existingSubmission.submissionText}</p>
                          {existingSubmission.attachmentName ? (
                            <p className="text-sm text-slate-500">
                              File: {existingSubmission.attachmentName}
                              {existingSubmission.attachmentPath ? (
                                <>
                                  {" "}
                                  <a href={existingSubmission.attachmentPath} target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">
                                    View file
                                  </a>
                                </>
                              ) : null}
                            </p>
                          ) : null}
                          {existingSubmission.grade ? <p className="text-sm text-slate-700">Grade: {existingSubmission.grade}</p> : null}
                          {existingSubmission.feedback ? <p className="text-sm text-slate-700">Feedback: {existingSubmission.feedback}</p> : null}
                        </div>
                      ) : (
                        canSubmitWork && (
                          <div className="mt-4 space-y-2">
                            <textarea
                              value={submissionTextByWork[item.id] ?? ""}
                              onChange={(event) => setSubmissionTextByWork((current) => ({ ...current, [item.id]: event.target.value }))}
                              placeholder={`Submit your response for ${item.title}`}
                              className="min-h-[90px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            <input
                              type="file"
                              onChange={(event) => setAttachmentByWork((current) => ({ ...current, [item.id]: event.target.files?.[0] ?? null }))}
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                            <Button
                              size="sm"
                              onClick={() => onSubmitWork?.(item.id, assignment.id, submissionTextByWork[item.id] ?? "", attachmentByWork[item.id] ?? null)}
                              disabled={submitting || (!submissionTextByWork[item.id]?.trim() && !attachmentByWork[item.id])}
                            >
                              {submitting ? "Submitting..." : "Submit work"}
                            </Button>
                          </div>
                        )
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
