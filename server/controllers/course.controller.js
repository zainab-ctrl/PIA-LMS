const fs = require("fs");
const path = require("path");
const pool = require("../config/db");

const saveUploadedAttachment = (reqFile) => {
  if (!reqFile) return null;

  const uploadDir = path.join(__dirname, "..", "uploads");
  const finalPath = path.join(uploadDir, reqFile.filename);
  const relativePath = `/uploads/${reqFile.filename}`;

  return {
    attachmentName: reqFile.originalname,
    attachmentPath: relativePath,
    storedPath: finalPath,
  };
};

exports.getCourses = async (req, res) => {
  try {
    const role = req.user?.role;
    const userId = req.user?.id;

    let query = `
      SELECT
        c.Id AS id,
        c.Title AS title,
        c.Category AS category,
        c.Description AS description,
        c.LessonsCount AS lessonsCount,
        c.Status AS status,
        c.InstructorId AS instructorId,
        u.Name AS instructorName,
        ca.Id AS assignmentId,
        ca.UserId AS userId,
        ca.Status AS assignmentStatus,
        ca.ProgressPercentage AS progressPercentage,
        ca.CompletedAt AS completedAt
      FROM Courses c
      LEFT JOIN Users u ON u.Id = c.InstructorId
      LEFT JOIN CourseAssignments ca ON ca.CourseId = c.Id AND ca.UserId = ?
    `;
    let params = [userId];

    if (role === "ADMIN" || role === "HR") {
      query += `ORDER BY c.Id ASC`;
    } else if (role === "INSTRUCTOR") {
      query += `WHERE c.InstructorId = ? ORDER BY c.Id ASC`;
      params.push(userId);
    } else {
      query += `WHERE EXISTS (SELECT 1 FROM CourseAssignments ca2 WHERE ca2.CourseId = c.Id AND ca2.UserId = ?) ORDER BY c.Id ASC`;
      params.push(userId);
    }

    const [rows] = await pool.query(query, params);

    const courses = rows.map((course) => ({
      id: course.id,
      title: course.title,
      category: course.category,
      description: course.description,
      lessonsCount: course.lessonsCount,
      status: course.status,
      instructorId: course.instructorId,
      instructorName: course.instructorName,
      assignmentId: course.assignmentId,
      assignmentStatus: course.assignmentStatus || "NOT_ASSIGNED",
      progressPercentage: course.progressPercentage || 0,
      completedAt: course.completedAt,
    }));

    res.json(courses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.getAssignments = async (req, res) => {
  try {
    const role = req.user?.role;
    const userId = req.user?.id;

    const [rows] = await pool.query(
      `
      SELECT
        ca.Id AS id,
        ca.UserId AS userId,
        u.Name AS userName,
        u.Role AS userRole,
        c.Id AS courseId,
        c.Title AS courseTitle,
        ca.Status AS status,
        ca.ProgressPercentage AS progressPercentage,
        ca.AssignedAt AS assignedAt
      FROM CourseAssignments ca
      JOIN Users u ON u.Id = ca.UserId
      JOIN Courses c ON c.Id = ca.CourseId
      WHERE (? = 'ADMIN' OR ? = 'HR' OR (? = 'INSTRUCTOR' AND c.InstructorId = ?) OR ca.UserId = ?)
      ORDER BY ca.AssignedAt DESC
      `,
      [role, role, role, userId, userId]
    );

    res.json(rows.map((assignment) => ({
      id: assignment.id,
      userId: assignment.userId,
      userName: assignment.userName,
      userRole: assignment.userRole,
      courseId: assignment.courseId,
      courseTitle: assignment.courseTitle,
      status: assignment.status,
      progressPercentage: assignment.progressPercentage || 0,
      assignedAt: assignment.assignedAt,
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.createCourse = async (req, res) => {
  try {
    if (req.user?.role !== "ADMIN" && req.user?.role !== "HR" && req.user?.role !== "INSTRUCTOR") {
      return res.status(403).json({ message: "Only admin, HR, or instructors can create courses" });
    }

    const { title, category, description, lessonsCount, instructorId } = req.body;
    const resolvedInstructorId = req.user?.role === "INSTRUCTOR"
      ? req.user.id
      : instructorId && Number(instructorId) > 0
        ? Number(instructorId)
        : req.user.id;

    const [result] = await pool.query(
      `INSERT INTO Courses (Title, Category, Description, LessonsCount, Status, InstructorId) VALUES (?, ?, ?, ?, 'ACTIVE', ?)`,
      [title, category, description, lessonsCount, resolvedInstructorId]
    );

    res.status(201).json({ id: result.insertId, message: "Course created successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.assignCourse = async (req, res) => {
  try {
    if (req.user?.role !== "ADMIN" && req.user?.role !== "HR" && req.user?.role !== "INSTRUCTOR") {
      return res.status(403).json({ message: "Only admin, HR, or instructors can assign courses" });
    }

    const { userId, courseId } = req.body;

    if (!userId || !courseId) {
      return res.status(400).json({ message: "Please select both a user and a course." });
    }

    const [userRows] = await pool.query(`SELECT Id FROM Users WHERE Id = ?`, [userId]);
    const [courseRows] = await pool.query(`SELECT Id FROM Courses WHERE Id = ?`, [courseId]);

    if (userRows.length === 0 || courseRows.length === 0) {
      return res.status(404).json({ message: "The selected user or course was not found." });
    }

    const [existing] = await pool.query(
      `SELECT Id FROM CourseAssignments WHERE UserId = ? AND CourseId = ?`,
      [userId, courseId]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: "This course is already assigned to the selected user." });
    }

    const [result] = await pool.query(
      `INSERT INTO CourseAssignments (UserId, CourseId, AssignedBy, Status, ProgressPercentage) VALUES (?, ?, ?, 'PENDING', 0)`,
      [userId, courseId, req.user.id]
    );

    res.status(201).json({ id: result.insertId, message: "Course assigned successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    if (req.user?.role !== "ADMIN" && req.user?.role !== "HR" && req.user?.role !== "INSTRUCTOR") {
      return res.status(403).json({ message: "You do not have permission to edit courses." });
    }

    const courseId = req.params.courseId;
    const { title, category, description, lessonsCount } = req.body;

    if (req.user?.role === "INSTRUCTOR") {
      const [courseRows] = await pool.query(`SELECT Id FROM Courses WHERE Id = ? AND InstructorId = ?`, [courseId, req.user.id]);
      if (courseRows.length === 0) {
        return res.status(403).json({ message: "You can only edit your own courses." });
      }
    }

    await pool.query(
      `UPDATE Courses SET Title = ?, Category = ?, Description = ?, LessonsCount = ? WHERE Id = ?`,
      [title, category, description, Number(lessonsCount) || 0, courseId]
    );

    res.json({ message: "Course updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    if (req.user?.role !== "ADMIN" && req.user?.role !== "HR" && req.user?.role !== "INSTRUCTOR") {
      return res.status(403).json({ message: "You do not have permission to delete courses." });
    }

    const courseId = req.params.courseId;

    if (req.user?.role === "INSTRUCTOR") {
      const [courseRows] = await pool.query(`SELECT Id FROM Courses WHERE Id = ? AND InstructorId = ?`, [courseId, req.user.id]);
      if (courseRows.length === 0) {
        return res.status(403).json({ message: "You can only delete your own courses." });
      }
    }

    await pool.query(`DELETE FROM CourseWorkSubmissions WHERE WorkId IN (SELECT Id FROM CourseWork WHERE CourseId = ?)`, [courseId]);
    await pool.query(`DELETE FROM CourseWork WHERE CourseId = ?`, [courseId]);
    await pool.query(`DELETE FROM CourseAssignments WHERE CourseId = ?`, [courseId]);
    await pool.query(`DELETE FROM Certificates WHERE CourseId = ?`, [courseId]);
    await pool.query(`DELETE FROM Courses WHERE Id = ?`, [courseId]);

    res.json({ message: "Course deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateCourseProgress = async (req, res) => {
  try {
    if (req.user?.role !== "INSTRUCTOR") {
      return res.status(403).json({ message: "Only instructors can update course progress." });
    }

    const { progressPercentage } = req.body;
    const assignmentId = req.params.assignmentId;
    const normalizedProgress = Math.min(100, Math.max(0, Number(progressPercentage) || 0));

    const status = normalizedProgress >= 100 ? "COMPLETED" : "IN_PROGRESS";
    const completedAt = normalizedProgress >= 100 ? new Date() : null;

    const [assignmentRows] = await pool.query(
      `SELECT ca.Id
       FROM CourseAssignments ca
       JOIN Courses c ON c.Id = ca.CourseId
       WHERE ca.Id = ? AND c.InstructorId = ?`,
      [assignmentId, req.user.id]
    );

    if (assignmentRows.length === 0) {
      return res.status(403).json({ message: "You can only update progress for courses you teach." });
    }

    await pool.query(
      `UPDATE CourseAssignments SET ProgressPercentage = ?, Status = ?, CompletedAt = ? WHERE Id = ?`,
      [normalizedProgress, status, completedAt, assignmentId]
    );

    res.json({ message: "Progress updated successfully", status, progressPercentage: normalizedProgress });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.getCourseWork = async (req, res) => {
  try {
    const role = req.user?.role;
    const userId = req.user?.id;

    const [rows] = await pool.query(
      `
      SELECT
        cw.Id AS id,
        cw.CourseId AS courseId,
        cw.Title AS title,
        cw.Type AS type,
        cw.Description AS description,
        cw.DueDate AS dueDate,
        cw.Status AS status,
        cw.AttachmentName AS attachmentName,
        cw.AttachmentPath AS attachmentPath,
        c.Title AS courseTitle,
        c.InstructorId AS instructorId
      FROM CourseWork cw
      JOIN Courses c ON c.Id = cw.CourseId
      WHERE (
        ? = 'ADMIN' OR
        ? = 'HR' OR
        (? = 'INSTRUCTOR' AND c.InstructorId = ?) OR
        EXISTS (SELECT 1 FROM CourseAssignments ca WHERE ca.CourseId = cw.CourseId AND ca.UserId = ?)
      )
      ORDER BY cw.DueDate IS NULL, cw.DueDate ASC, cw.CreatedAt DESC
      `,
      [role, role, role, userId, userId]
    );

    const workItems = [];

    for (const item of rows) {
      const [submissions] = await pool.query(
        `
        SELECT
          cs.Id AS id,
          cs.WorkId AS workId,
          cs.AssignmentId AS assignmentId,
          cs.StudentId AS studentId,
          cs.SubmissionText AS submissionText,
          cs.Status AS status,
          cs.Grade AS grade,
          cs.Feedback AS feedback,
          cs.SubmittedAt AS submittedAt,
          cs.AttachmentName AS attachmentName,
          cs.AttachmentPath AS attachmentPath,
          u.Name AS studentName
        FROM CourseWorkSubmissions cs
        LEFT JOIN Users u ON u.Id = cs.StudentId
        WHERE cs.WorkId = ?
        ORDER BY cs.SubmittedAt DESC
        `,
        [item.id]
      );

      workItems.push({
        id: item.id,
        courseId: item.courseId,
        courseTitle: item.courseTitle,
        title: item.title,
        type: item.type,
        description: item.description,
        dueDate: item.dueDate,
        status: item.status,
        instructorId: item.instructorId,
        attachmentName: item.attachmentName || null,
        attachmentPath: item.attachmentPath || null,
        submissions: submissions.map((submission) => ({
          ...submission,
          attachmentName: submission.attachmentName || null,
          attachmentPath: submission.attachmentPath || null,
        })),
      });
    }

    res.json(workItems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.createCourseWork = async (req, res) => {
  try {
    if (req.user?.role !== "ADMIN" && req.user?.role !== "HR" && req.user?.role !== "INSTRUCTOR") {
      return res.status(403).json({ message: "Only admins, HR, or instructors can create course work" });
    }

    const { courseId, title, type, description, dueDate } = req.body;
    const attachmentInfo = saveUploadedAttachment(req.file);

    if (!courseId || !title) {
      return res.status(400).json({ message: "Please provide a course and a title for the work item." });
    }

    if (req.user?.role === "INSTRUCTOR") {
      const [courseRows] = await pool.query(`SELECT Id FROM Courses WHERE Id = ? AND InstructorId = ?`, [courseId, req.user.id]);
      if (courseRows.length === 0) {
        return res.status(403).json({ message: "You can only create work for your own courses." });
      }
    }

    const [result] = await pool.query(
      `INSERT INTO CourseWork (CourseId, InstructorId, Title, Type, Description, DueDate, Status, AttachmentName, AttachmentPath) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)`,
      [courseId, req.user.id, title, type || "ASSIGNMENT", description || "", dueDate || null, attachmentInfo?.attachmentName || null, attachmentInfo?.attachmentPath || null]
    );

    res.status(201).json({
      id: result.insertId,
      message: "Course work created successfully",
      attachmentName: attachmentInfo?.attachmentName || null,
      attachmentPath: attachmentInfo?.attachmentPath || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.submitCourseWork = async (req, res) => {
  try {
    const { workId, assignmentId, submissionText } = req.body;
    const attachmentInfo = saveUploadedAttachment(req.file);

    if (!workId || !assignmentId) {
      return res.status(400).json({ message: "A work item and assignment are required for submission." });
    }

    const [assignmentRows] = await pool.query(
      `SELECT Id FROM CourseAssignments WHERE Id = ? AND UserId = ?`,
      [assignmentId, req.user.id]
    );

    if (assignmentRows.length === 0) {
      return res.status(403).json({ message: "You can only submit work for your own assigned course." });
    }

    const [result] = await pool.query(
      `INSERT INTO CourseWorkSubmissions (WorkId, AssignmentId, StudentId, SubmissionText, Status, SubmittedAt, AttachmentName, AttachmentPath) VALUES (?, ?, ?, ?, 'SUBMITTED', NOW(), ?, ?)`,
      [workId, assignmentId, req.user.id, submissionText || "", attachmentInfo?.attachmentName || null, attachmentInfo?.attachmentPath || null]
    );

    res.status(201).json({
      id: result.insertId,
      message: "Work submitted successfully",
      attachmentName: attachmentInfo?.attachmentName || null,
      attachmentPath: attachmentInfo?.attachmentPath || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.gradeCourseWorkSubmission = async (req, res) => {
  try {
    const submissionId = req.params.submissionId;
    const { grade, feedback } = req.body;

    if (req.user?.role !== "ADMIN" && req.user?.role !== "HR" && req.user?.role !== "INSTRUCTOR") {
      return res.status(403).json({ message: "Only instructors or admins can grade submissions" });
    }

    if (req.user?.role === "INSTRUCTOR") {
      const [submissionRows] = await pool.query(
        `
        SELECT cs.Id
        FROM CourseWorkSubmissions cs
        JOIN CourseWork cw ON cw.Id = cs.WorkId
        WHERE cs.Id = ? AND cw.InstructorId = ?
        `,
        [submissionId, req.user.id]
      );

      if (submissionRows.length === 0) {
        return res.status(403).json({ message: "You can only grade submissions for your own course work." });
      }
    }

    await pool.query(
      `UPDATE CourseWorkSubmissions SET Grade = ?, Feedback = ?, Status = 'GRADED', ReviewedAt = NOW() WHERE Id = ?`,
      [grade || null, feedback || null, submissionId]
    );

    res.json({ message: "Submission graded successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
