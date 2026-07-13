const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const { getCertificates, issueCertificate } = require("../controllers/certificate.controller");

const router = express.Router();

router.get("/", authMiddleware, getCertificates);
router.post("/", authMiddleware, issueCertificate);

module.exports = router;
