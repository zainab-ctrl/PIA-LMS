const bcrypt = require("bcrypt");
const pool = require("../config/db");

exports.getUsers = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        Id AS id,
        EmployeeId AS employeeId,
        Name AS name,
        Email AS email,
        Department AS department,
        Designation AS designation,
        Address AS address,
        ContactNumber AS contactNumber,
        Role AS role,
        Status AS status,
        CoursesAssigned AS coursesAssigned,
        Certificates AS certificates,
        CreatedAt AS createdAt
      FROM Users
      WHERE Role IN ('ADMIN', 'HR', 'INSTRUCTOR', 'EMPLOYEE')
      ORDER BY Id DESC
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT
        Id AS id,
        EmployeeId AS employeeId,
        Name AS name,
        Email AS email,
        Department AS department,
        Designation AS designation,
        Address AS address,
        ContactNumber AS contactNumber,
        Role AS role,
        Status AS status,
        CoursesAssigned AS coursesAssigned,
        Certificates AS certificates,
        CreatedAt AS createdAt
      FROM Users
      WHERE Id = ?
      `,
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const { employeeId, name, email, department, designation, role, status, password } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const suppliedPassword = typeof password === "string" ? password.trim() : "";
    const fallbackPassword = suppliedPassword || `Pia@${String(employeeId || "User").replace(/\s+/g, "").slice(0, 6) || "2026"}`;
    const passwordHash = await bcrypt.hash(fallbackPassword, 10);

    const [result] = await pool.query(
      `
      INSERT INTO Users
      (
        EmployeeId,
        Name,
        Email,
        PasswordHash,
        Department,
        Designation,
        Role,
        Status,
        CoursesAssigned,
        Certificates
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
      `,
      [employeeId || null, name, email, passwordHash, department || null, designation || null, role || "EMPLOYEE", status || "ACTIVE"]
    );

    res.status(201).json({
      id: result.insertId,
      message: "User created successfully",
      temporaryPassword: suppliedPassword ? undefined : fallbackPassword,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { employeeId, name, email, department, designation, role, status } = req.body;

    await pool.query(
      `
      UPDATE Users
      SET
        EmployeeId=?,
        Name=?,
        Email=?,
        Department=?,
        Designation=?,
        Role=?,
        Status=?
      WHERE Id=?
      `,
      [employeeId, name, email, department, designation, role, status, req.params.id]
    );

    res.json({ message: "User updated successfully" });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;

    await pool.query("DELETE FROM Certificates WHERE UserId = ?", [userId]);
    await pool.query("DELETE FROM CourseAssignments WHERE UserId = ?", [userId]);
    await pool.query("DELETE FROM Users WHERE Id = ?", [userId]);

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    next(err);
  }
};