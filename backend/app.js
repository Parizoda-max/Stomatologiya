const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.join(__dirname, ".env") });

const cors = require("cors");
const { getAllowedOrigins, getJwtSecret } = require("./config/security");
const { sequelize } = require("./model");
const userRouter = require("./routes/userRoute");
const branchRoutes = require("./routes/branchRoute");
const doctorRoutes = require("./routes/doctorRoute");
const authRoutes = require("./routes/authRoute");
const serviceRoutes = require("./routes/serviceRoute");
const appointmentRoutes = require("./routes/appointmentRoute");
const auditRoutes = require("./routes/auditRoute");

const { setupSwagger } = require("./swagger/swagger");

const app = express();
const allowedOrigins = getAllowedOrigins();
getJwtSecret();

// Middleware
app.use(express.json());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    },
  }),
);

// Routes

app.use("/api", userRouter);
app.use("/api", branchRoutes);
app.use("/api", doctorRoutes);
app.use("/api", authRoutes);
app.use("/api", serviceRoutes);
app.use("/api", appointmentRoutes);
app.use("/api", auditRoutes);

// Swagger
setupSwagger(app);

app.use((error, req, res, next) => {
  if (error.message === "Origin is not allowed by CORS") {
    return res.status(403).send(error.message);
  }
  return next(error);
});

const PORT = process.env.PORT || 3333;

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Baza yoki server xatosi:", err.message);
  }
}

startServer();
