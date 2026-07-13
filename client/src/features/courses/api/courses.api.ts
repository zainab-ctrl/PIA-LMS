import api from "@/services/axios";

export interface CourseItem {
  id: number;
  title: string;
  category: string;
  description: string;
  lessonsCount: number;
  status: string;
  instructorId?: number;
  instructorName?: string;
  assignmentId?: number;
  assignmentStatus?: string;
  progressPercentage?: number;
  completedAt?: string | null;
}

export interface CourseAssignmentItem {
  id: number;
  userId: number;
  userName: string;
  userRole: string;
  courseId: number;
  courseTitle: string;
  status: string;
  progressPercentage: number;
  assignedAt?: string | null;
}

export interface CourseWorkItem {
  id: number;
  courseId: number;
  courseTitle: string;
  title: string;
  type: string;
  description?: string;
  dueDate?: string | null;
  status: string;
  instructorId?: number;
  attachmentName?: string | null;
  attachmentPath?: string | null;
  submissions?: Array<{
    id: number;
    workId: number;
    assignmentId: number;
    studentId: number;
    submissionText?: string;
    status: string;
    grade?: string;
    feedback?: string;
    submittedAt?: string | null;
    studentName?: string;
    attachmentName?: string | null;
    attachmentPath?: string | null;
  }>;
}

export const getCourses = async () => {
  const res = await api.get("/courses");
  return res.data as CourseItem[];
};

export const getAssignments = async () => {
  const res = await api.get("/courses/assignments");
  return res.data as CourseAssignmentItem[];
};

export const createCourse = async (data: { title: string; category: string; description: string; lessonsCount: number; instructorId?: number }) => {
  const res = await api.post("/courses", data);
  return res.data;
};

export const assignCourse = async (data: { userId: number; courseId: number }) => {
  const res = await api.post("/courses/assign", data);
  return res.data;
};

export const updateCourse = async (courseId: number, data: { title: string; category: string; description: string; lessonsCount: number }) => {
  const res = await api.put(`/courses/${courseId}`, data);
  return res.data;
};

export const deleteCourse = async (courseId: number) => {
  const res = await api.delete(`/courses/${courseId}`);
  return res.data;
};

export const updateCourseProgress = async (assignmentId: number, progressPercentage: number) => {
  const res = await api.put(`/courses/progress/${assignmentId}`, { progressPercentage });
  return res.data;
};

export const getCourseWork = async () => {
  const res = await api.get("/courses/work");
  return res.data as CourseWorkItem[];
};

export const createCourseWork = async (data: { courseId: number; title: string; description?: string; dueDate?: string; attachment?: File | null }) => {
  const formData = new FormData();
  formData.append("courseId", String(data.courseId));
  formData.append("title", data.title);
  formData.append("description", data.description || "");
  formData.append("dueDate", data.dueDate || "");
  formData.append("type", "ASSIGNMENT");
  if (data.attachment) {
    formData.append("attachment", data.attachment);
  }

  const res = await api.post("/courses/work", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const submitCourseWork = async (data: { workId: number; assignmentId: number; submissionText?: string; attachment?: File | null }) => {
  const formData = new FormData();
  formData.append("workId", String(data.workId));
  formData.append("assignmentId", String(data.assignmentId));
  formData.append("submissionText", data.submissionText || "");
  if (data.attachment) {
    formData.append("attachment", data.attachment);
  }

  const res = await api.post("/courses/submit-work", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const gradeCourseWorkSubmission = async (submissionId: number, data: { grade: string; feedback?: string }) => {
  const res = await api.put(`/courses/grade/${submissionId}`, data);
  return res.data;
};
