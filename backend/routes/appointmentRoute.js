const express = require("express");
const controller = require("../controllers/appointmentController");
const {
  authenticateToken,
  optionalAuthentication,
  authorizeRoles,
} = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Appointments
 *   description: Patient appointment bookings
 */

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     tags: [Appointments]
 *     summary: Book an appointment
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [patientName, patientPhone, branchId, serviceId, doctorId, date, slot]
 *             properties:
 *               userId:
 *                 type: integer
 *                 nullable: true
 *               patientName:
 *                 type: string
 *               patientPhone:
 *                 type: string
 *               branchId:
 *                 type: integer
 *               serviceId:
 *                 type: integer
 *               doctorId:
 *                 type: integer
 *               toothNumber:
 *                 type: integer
 *                 nullable: true
 *               date:
 *                 type: string
 *                 format: date
 *               slot:
 *                 type: string
 *                 example: "11:00"
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Appointment created with patient, doctor, branch and service
 *       400:
 *         description: Invalid input or related record
 *       409:
 *         description: Doctor's slot is already booked
 */
router.post("/appointments", optionalAuthentication, controller.createAppointment);

router.get("/appointments/availability", controller.getBookedSlots);

/**
 * @swagger
 * /api/appointments:
 *   get:
 *     tags: [Appointments]
 *     summary: Get appointments and related records
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: doctorId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, completed, cancelled]
 *     responses:
 *       200:
 *         description: Appointment list
 */
router.get("/appointments", authenticateToken, controller.getAppointments);

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     tags: [Appointments]
 *     summary: Get an appointment
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Appointment with related records
 *       404:
 *         description: Appointment not found
 */
router.get("/appointments/:id", authenticateToken, controller.getAppointmentById);

/**
 * @swagger
 * /api/appointments/{id}:
 *   put:
 *     tags: [Appointments]
 *     summary: Update appointment details
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: integer
 *                 nullable: true
 *               patientName:
 *                 type: string
 *               patientPhone:
 *                 type: string
 *               branchId:
 *                 type: integer
 *               serviceId:
 *                 type: integer
 *               doctorId:
 *                 type: integer
 *               toothNumber:
 *                 type: integer
 *                 nullable: true
 *               date:
 *                 type: string
 *                 format: date
 *               slot:
 *                 type: string
 *               notes:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, completed, cancelled]
 *     responses:
 *       200:
 *         description: Appointment updated
 *       400:
 *         description: Invalid input or related record
 *       404:
 *         description: Appointment not found
 *       409:
 *         description: Doctor's slot is already booked
 */
router.put(
  "/appointments/:id",
  authenticateToken,
  authorizeRoles("admin", "super_admin"),
  controller.updateAppointment,
);

/**
 * @swagger
 * /api/appointments/{id}/status:
 *   patch:
 *     tags: [Appointments]
 *     summary: Change appointment status
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, completed, cancelled]
 *     responses:
 *       200:
 *         description: Appointment status updated
 *       400:
 *         description: Invalid status
 *       404:
 *         description: Appointment not found
 */
router.patch("/appointments/:id/status", authenticateToken, controller.updateAppointmentStatus);

/**
 * @swagger
 * /api/appointments/{id}/cancel:
 *   patch:
 *     tags: [Appointments]
 *     summary: Cancel an appointment
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Appointment cancelled
 *       404:
 *         description: Appointment not found
 */
router.patch("/appointments/:id/cancel", authenticateToken, controller.cancelAppointment);

/**
 * @swagger
 * /api/appointments/{id}:
 *   delete:
 *     tags: [Appointments]
 *     summary: Delete an appointment
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Appointment deleted
 *       404:
 *         description: Appointment not found
 */
router.delete(
  "/appointments/:id",
  authenticateToken,
  authorizeRoles("admin", "super_admin"),
  controller.deleteAppointment,
);

module.exports = router;
