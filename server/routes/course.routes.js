const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const authMiddleware = require("../middleware/auth.middleware");
const {
  getCourses,
  getAssignments,
  createCourse,
  assignCourse,
  updateCourse,
  deleteCourse,
  updateCourseProgress,
  getCourseWork,
  createCourseWork,
  submitCourseWork,
  gradeCourseWorkSubmission,
} = require("../controllers/course.controller");

const router = express.Router();
const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({ storage });

router.get("/", authMiddleware, getCourses);
router.get("/assignments", authMiddleware, getAssignments);
router.get("/work", authMiddleware, getCourseWork);
router.post("/", authMiddleware, createCourse);
router.post("/assign", authMiddleware, assignCourse);
router.post("/work", authMiddleware, upload.single("attachment"), createCourseWork);
router.post("/submit-work", authMiddleware, upload.single("attachment"), submitCourseWork);
router.put("/progress/:assignmentId", authMiddleware, updateCourseProgress);
router.put("/grade/:submissionId", authMiddleware, gradeCourseWorkSubmission);
router.put("/:courseId", authMiddleware, updateCourse);
router.delete("/:courseId", authMiddleware, deleteCourse);

module.exports = router;
