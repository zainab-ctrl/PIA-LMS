const pool = require("../config/db");

exports.getDashboardData = async (req, res) => {
  try {
    const role = req.user?.role || "EMPLOYEE";
    const [userRows] = await pool.query(`
      SELECT
        Id,
        Name,
        Email,
        Role,
        Status,
        CoursesAssigned,
        Certificates,
        CreatedAt
      FROM Users
      ORDER BY CreatedAt DESC
    `);

    const currentUser = userRows.find((user) => user.Email === req.user?.email) || userRows[0] || null;
    const [courseRows] = await pool.query(`
      SELECT
        Id,
        Title,
        Category,
        InstructorId
      FROM Courses
      ORDER BY Id DESC
    `);

    const [assignmentRows] = await pool.query(`
      SELECT
        ca.Id,
        ca.UserId,
        ca.CourseId,
        ca.Status,
        ca.ProgressPercentage,
        u.Name AS userName,
        u.Role AS userRole,
        c.Title AS courseTitle,
        c.InstructorId AS instructorId
      FROM CourseAssignments ca
      JOIN Users u ON u.Id = ca.UserId
      JOIN Courses c ON c.Id = ca.CourseId
    `);

    const courseCount = courseRows.length;
    const assignedCourseCount = assignmentRows.length;
    const instructorCourseCount = courseRows.filter((c) => c.InstructorId === req.user?.id).length;
    const employeeAssignments = assignmentRows.filter((a) => a.UserId === req.user?.id);
    const instructorAssignments = assignmentRows.filter((a) => a.instructorId === req.user?.id);

    const recentActivity = [];
    if (role === "ADMIN") {
      recentActivity.push({ title: "Course catalog available", detail: `${courseCount} course(s) published` });
      recentActivity.push({ title: "Reports ready", detail: `${courseCount} courses and ${assignedCourseCount} assignments tracked` });
    } else if (role === "HR") {
      recentActivity.push({ title: "Course creation enabled", detail: "Create new courses and assign them to staff." });
      recentActivity.push({ title: "Assignments pending", detail: `${assignedCourseCount} assigned course records found` });
    } else if (role === "INSTRUCTOR") {
      recentActivity.push({ title: "Your courses", detail: `${instructorCourseCount} assigned course(s) to manage` });
      recentActivity.push({ title: "Learner assignments", detail: `${instructorAssignments.length} learner assignment(s)` });
    } else {
      recentActivity.push({ title: "Your assigned courses", detail: `${employeeAssignments.length} course(s) assigned to you` });
      recentActivity.push({ title: "Your progress", detail: `${employeeAssignments.filter((item) => item.ProgressPercentage >= 100).length} completed course(s)` });
    }

    let stats = [];
    let upcoming = [];
    let activities = recentActivity;
    let quickActions = [];

    if (role === "ADMIN") {
      stats = [
        { label: "Course catalog", value: courseCount.toString(), change: "Published" },
        { label: "Reports", value: "Available", change: "Live" },
        { label: "Assignments tracked", value: assignedCourseCount.toString(), change: "Updated" },
      ];
      upcoming = [
        { title: "Review courses", detail: `Open the catalog to manage course content.` },
        { title: "Run reports", detail: `Use reports to analyze course and assignment data.` },
      ];
      quickActions = [
        { label: "Open courses", path: "/courses" },
        { label: "Open reports", path: "/reports" },
      ];
    } else if (role === "HR") {
      stats = [
        { label: "Create courses", value: "Enabled", change: "Ready" },
        { label: "Assign courses", value: assignedCourseCount.toString(), change: "Total" },
        { label: "Course catalog", value: courseCount.toString(), change: "Available" },
      ];
      upcoming = [
        { title: "Create a course", detail: "Add training content and assign it to employees." },
        { title: "Assign courses", detail: `There are ${assignedCourseCount} assigned trainings across users.` },
      ];
      quickActions = [
        { label: "Create course", path: "/courses" },
        { label: "Manage assignments", path: "/courses" },
      ];
    } else if (role === "INSTRUCTOR") {
      stats = [
        { label: "Assigned courses", value: instructorCourseCount.toString(), change: "Yours" },
        { label: "Learner assignments", value: instructorAssignments.length.toString(), change: "Tracked" },
        { label: "Course content", value: "Manageable", change: "Live" },
      ];
      upcoming = [
        { title: "Manage assigned courses", detail: `${instructorCourseCount} course(s) are assigned to you.` },
        { title: "Review learner work", detail: `${instructorAssignments.length} learner assignment(s) across your courses.` },
      ];
      quickActions = [
        { label: "Open courses", path: "/courses" },
        { label: "Open certificates", path: "/certificates" },
      ];
    } else {
      stats = [
        { label: "Assigned courses", value: employeeAssignments.length.toString(), change: "Assigned" },
        { label: "Progress", value: `${employeeAssignments.filter((item) => item.ProgressPercentage >= 100).length} completed`, change: "Updated" },
        { label: "Manage learning", value: "Active", change: "Track" },
      ];
      upcoming = [
        { title: "Continue your courses", detail: `${employeeAssignments.length} assigned training(s) are active for you.` },
        { title: "Track course status", detail: `${employeeAssignments.filter((item) => item.ProgressPercentage < 100).length} in progress.` },
      ];
      quickActions = [
        { label: "View courses", path: "/courses" },
        { label: "Open profile", path: "/profile" },
      ];
    }

    res.json({
      role,
      welcome: currentUser ? `Welcome back, ${currentUser.Name}` : "Welcome back",
      stats,
      upcoming,
      activities,
      quickActions,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
