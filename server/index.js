require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const path = require("path");
const morgan = require("morgan");
const fs = require("fs");
const http = require("http");
const https = require("https");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const initializeDatabase = require("./config/initDb");
const userRoutes = require("./routes/user.routes");
const authRoutes = require("./routes/auth.routes");
const notificationRoutes = require("./routes/notification.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const courseRoutes = require("./routes/course.routes");
const certificateRoutes = require("./routes/certificate.routes");
const sanitizeInput = require("./middleware/sanitizeInput");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const port = Number(process.env.PORT || 5000);
const host = process.env.HOST || "localhost";
const corsOrigin = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",");

app.set("trust proxy", 1);
app.use(morgan("combined"));
app.use(
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 100),
    standardHeaders: true,
    legacyHeaders: false,
  })
);
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(sanitizeInput);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.send("PIA LMS API Running...");
});

app.use(errorHandler);

async function startServer() {
  await initializeDatabase();

  const shouldUseHttps = process.env.ENABLE_HTTPS === "true";
  const keyPath = process.env.SSL_KEY_PATH;
  const certPath = process.env.SSL_CERT_PATH;

  if (shouldUseHttps && keyPath && certPath && fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    const httpsOptions = {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath),
    };

    https.createServer(httpsOptions, app).listen(port, host, () => {
      console.log(`HTTPS server running on https://${host}:${port}`);
    });
    return;
  }

  if (shouldUseHttps) {
    console.warn("HTTPS enabled but SSL certificate files were not found. Falling back to HTTP.");
  }

  http.createServer(app).listen(port, host, () => {
    console.log(`HTTP server running on http://${host}:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Server startup failed", err);
  process.exit(1);
});