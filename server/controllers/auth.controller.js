require("dotenv").config();
const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const JWT_SECRET = process.env.JWT_SECRET || "change-me-in-production";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "change-me-in-production-refresh";
const resetTokens = new Map();

const isBcryptHash = (value) => typeof value === "string" && /^\$2[aby]\$/.test(value);

const verifyPassword = async (inputPassword, storedPasswordHash) => {
  if (!storedPasswordHash) return false;

  if (isBcryptHash(storedPasswordHash)) {
    return bcrypt.compare(inputPassword, storedPasswordHash);
  }

  return inputPassword === storedPasswordHash;
};

const signTokenPair = (user) => ({
  accessToken: jwt.sign({ id: user.Id, role: user.Role }, JWT_SECRET, { expiresIn: "15m" }),
  refreshToken: jwt.sign({ id: user.Id, role: user.Role }, JWT_REFRESH_SECRET, { expiresIn: "7d" }),
});

const buildUserPayload = (user) => ({
  id: user.Id,
  employeeId: user.EmployeeId,
  name: user.Name,
  email: user.Email,
  department: user.Department,
  designation: user.Designation,
  address: user.Address,
  contactNumber: user.ContactNumber,
  role: user.Role,
  status: user.Status,
});

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const [rows] = await pool.query(
      `
      SELECT
        Id,
        EmployeeId,
        Name,
        Email,
        PasswordHash,
        Department,
        Designation,
        Address,
        ContactNumber,
        Role,
        Status
      FROM Users
      WHERE Email = ?
      `,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "No account was found for that email address." });
    }

    const user = rows[0];

    if (user.Status !== "ACTIVE") {
      return res.status(403).json({ message: "User account is inactive" });
    }

    const validPassword = await verifyPassword(password, user.PasswordHash);

    if (!validPassword) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!isBcryptHash(user.PasswordHash)) {
      const upgradedHash = await bcrypt.hash(password, 10);
      await pool.query(`UPDATE Users SET PasswordHash = ? WHERE Id = ?`, [upgradedHash, user.Id]);
    }

    const { accessToken, refreshToken } = signTokenPair(user);

    res.json({
      token: accessToken,
      refreshToken,
      user: buildUserPayload(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh token is required" });
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const [rows] = await pool.query(`SELECT Id, EmployeeId, Name, Email, Department, Designation, Address, ContactNumber, Role, Status FROM Users WHERE Id = ?`, [decoded.id]);

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const tokenPair = signTokenPair(rows[0]);
    res.json({ token: tokenPair.accessToken, refreshToken: tokenPair.refreshToken, user: buildUserPayload(rows[0]) });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res, next) => {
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
        Status AS status
      FROM Users
      WHERE Id = ?
      `,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { address, contactNumber } = req.body;

    await pool.query(
      `
      UPDATE Users
      SET Address = ?, ContactNumber = ?
      WHERE Id = ?
      `,
      [address || null, contactNumber || null, req.user.id]
    );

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
        Status AS status
      FROM Users
      WHERE Id = ?
      `,
      [req.user.id]
    );

    res.json({ message: "Profile updated successfully", user: rows[0] });
  } catch (err) {
    next(err);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    const [rows] = await pool.query(`SELECT PasswordHash FROM Users WHERE Id = ?`, [req.user.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const validPassword = await verifyPassword(currentPassword, rows[0].PasswordHash);

    if (!validPassword) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await pool.query(`UPDATE Users SET PasswordHash = ? WHERE Id = ?`, [passwordHash, req.user.id]);

    res.json({ message: "Password changed successfully" });
  } catch (err) {
    next(err);
  }
};

exports.adminResetPassword = async (req, res, next) => {
  try {
    if (req.user?.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(`UPDATE Users SET PasswordHash = ? WHERE Email = ?`, [passwordHash, email]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "No matching user found" });
    }

    res.json({ message: `Password reset successfully for ${email}` });
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const [rows] = await pool.query(`SELECT Id, Email, Name FROM Users WHERE Email = ?`, [email]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "No account was found for that email address." });
    }

    const token = crypto.randomBytes(20).toString("hex");
    resetTokens.set(token, { email, userId: rows[0].Id });

    res.json({
      message: `A password reset link has been prepared for ${rows[0].Email}. Use the reset link with token: ${token}`,
    });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const resetEntry = resetTokens.get(token);

    if (!resetEntry) {
      return res.status(400).json({ message: "Reset token is invalid or has expired." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(`UPDATE Users SET PasswordHash = ? WHERE Id = ?`, [passwordHash, resetEntry.userId]);
    resetTokens.delete(token);

    res.json({ message: "Password updated successfully. You can now sign in." });
  } catch (err) {
    next(err);
  }
};