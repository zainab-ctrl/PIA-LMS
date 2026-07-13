const pool = require("../config/db");

exports.getCertificates = async (req, res) => {
  try {
    const role = req.user?.role;
    const userId = req.user?.id;

    const [rows] = await pool.query(`
      SELECT
        c.Id AS id,
        c.Title AS title,
        c.Status AS status,
        c.IssuedAt AS issuedAt,
        c.CourseId AS courseId,
        co.Title AS courseTitle,
        c.UserId AS userId,
        u.Name AS userName
      FROM Certificates c
      LEFT JOIN Courses co ON co.Id = c.CourseId
      LEFT JOIN Users u ON u.Id = c.UserId
      WHERE (? = 'ADMIN' OR ? = 'HR' OR c.UserId = ? OR (? = 'INSTRUCTOR' AND EXISTS (SELECT 1 FROM Courses co2 WHERE co2.Id = c.CourseId AND co2.InstructorId = ?)))
      ORDER BY c.Id DESC
    `, [role, role, userId, role, userId]);

    res.json(rows.map((item) => ({
      id: item.id,
      title: item.title || item.courseTitle,
      courseTitle: item.courseTitle,
      status: item.status,
      issuedAt: item.issuedAt,
      userId: item.userId,
      userName: item.userName,
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.issueCertificate = async (req, res) => {
  try {
    if (req.user?.role !== 'INSTRUCTOR') {
      return res.status(403).json({ message: 'Only instructors can issue certificates' });
    }

    const { userId, courseId, title } = req.body;

    if (!userId || !courseId) {
      return res.status(400).json({ message: 'Please select a user and a course.' });
    }

    const [courseRows] = await pool.query(
      `SELECT Id FROM Courses WHERE Id = ? AND InstructorId = ?`,
      [courseId, req.user.id]
    );

    if (courseRows.length === 0) {
      return res.status(403).json({ message: 'You can only issue certificates for courses you teach.' });
    }

    const [assignmentRows] = await pool.query(
      `SELECT Id, Status FROM CourseAssignments WHERE UserId = ? AND CourseId = ?`,
      [userId, courseId]
    );

    if (assignmentRows.length === 0) {
      return res.status(404).json({ message: 'No course assignment found for the selected user and course.' });
    }

    if (assignmentRows[0].Status !== 'COMPLETED') {
      return res.status(400).json({ message: 'The selected course must be completed before issuing a certificate.' });
    }

    await pool.query(
      `INSERT INTO Certificates (UserId, CourseId, Title, Status, IssuedAt) VALUES (?, ?, ?, 'ISSUED', NOW())`,
      [userId, courseId, title]
    );

    res.status(201).json({ message: 'Certificate issued successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
