const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

const {
  login,
  refreshToken,
  getProfile,
  updateProfile,
  changePassword,
  adminResetPassword,
  forgotPassword,
  resetPassword,
} = require("../controllers/auth.controller");

router.post("/login", login);
router.post("/refresh", refreshToken);
router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);
router.post("/change-password", authMiddleware, changePassword);
router.post("/admin-reset-password", authMiddleware, adminResetPassword);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

module.exports = router;