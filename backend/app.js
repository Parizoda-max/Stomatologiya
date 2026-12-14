const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.join(__dirname, ".env") });

const cors = require("cors");
const { sequelize } = require("./model");
const userRouter = require("./routes/userRoute");
const branchRoutes = require("./routes/branchRoute");
const doctorRoutes = require("./routes/doctorRoute");
const authRoutes = require("./routes/authRoute");
const serviceRoutes = require("./routes/serviceRoute");
const appointmentRoutes = require("./routes/appointmentRoute");
const auditRoutes = require("./routes/auditRoute");
const telegramApprovalRoutes = require("./routes/telegramApprovalRoute");
const telegramApproval = require("./middleware/telegramApproval");
const { startTelegramBot } = require("./services/telegramBot");
const { setupSwagger } = require("./swagger/swagger");

const app = express();

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: "*",
  }),
);

// Routes
app.use("/api", telegramApprovalRoutes);
app.use("/api", telegramApproval);
app.use("/api", userRouter);
app.use("/api", branchRoutes);
app.use("/api", doctorRoutes);
app.use("/api", authRoutes);
app.use("/api", serviceRoutes);
app.use("/api", appointmentRoutes);
app.use("/api", auditRoutes);

// Swagger
setupSwagger(app);

const PORT = process.env.PORT || 3333;
app.use((error, _req, res, _next) => {
  console.error("Unhandled API error:", error);
  res.status(500).send("Internal server error");
});

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await startTelegramBot();

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Baza yoki server xatosi:", err.message);
  }
}

startServer();
