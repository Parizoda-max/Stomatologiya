const express = require("express");
const router = express.Router();
const doctorController = require("../controllers/doctorController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Doctors
 *   description: Doctor management
 */

/**
 * @swagger
 * /api/doctors:
 *   post:
 *     tags: [Doctors]
 *     summary: Create a new doctor
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, branchId, license, specialtyUz, specialtyRu, specialtyEn]
 *             properties:
 *               userId:
 *                 type: integer
 *               branchId:
 *                 type: integer
 *               license:
 *                 type: string
 *               experience:
 *                 type: integer
 *               rating:
 *                 type: number
 *               languages:
 *                 type: array
 *                 items:
 *                   type: string
 *               specialtyUz:
 *                 type: string
 *               specialtyRu:
 *                 type: string
 *               specialtyEn:
 *                 type: string
 *               slots:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Doctor created
 *       400:
 *         description: Invalid input
 *       500:
 *         description: Server error
 */
router.post("/doctors", authenticateToken, authorizeRoles("admin", "super_admin"), doctorController.createDoctor);

/**
 * @swagger
 * /api/doctors:
 *   get:
 *     tags: [Doctors]
 *     summary: Get all doctors
 *     responses:
 *       200:
 *         description: List of doctors
 *       500:
 *         description: Server error
 */
router.get("/doctors", doctorController.getDoctor);

/**
 * @swagger
 * /api/doctors/search:
 *   get:
 *     tags: [Doctors]
 *     summary: Search doctors by license or specialty
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         required: true
 *         description: Search query for license, specialtyUz, specialtyRu or specialtyEn
 *     responses:
 *       200:
 *         description: List of doctors matching the search query
 *       400:
 *         description: Search query is required
 *       500:
 *         description: Server error
 */
router.get("/doctors/search", doctorController.searchDoctor);

/**
 * @swagger
 * /api/doctors/{id}:
 *   get:
 *     tags: [Doctors]
 *     summary: Get doctor by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Doctor ID
 *     responses:
 *       200:
 *         description: Doctor details
 *       404:
 *         description: Doctor not found
 *       500:
 *         description: Server error
 */
router.get("/doctors/:id", doctorController.getDoctorById);

/**
 * @swagger
 * /api/doctors/{id}:
 *   put:
 *     tags: [Doctors]
 *     summary: Update doctor by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Doctor ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: integer
 *               branchId:
 *                 type: integer
 *               license:
 *                 type: string
 *               experience:
 *                 type: integer
 *               rating:
 *                 type: number
 *               languages:
 *                 type: array
 *                 items:
 *                   type: string
 *               specialtyUz:
 *                 type: string
 *               specialtyRu:
 *                 type: string
 *               specialtyEn:
 *                 type: string
 *               slots:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Doctor updated
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Doctor not found
 *       500:
 *         description: Server error
 */
router.put("/doctors/:id", authenticateToken, authorizeRoles("admin", "super_admin"), doctorController.updateDoctor);

/**
 * @swagger
 * /api/doctors/{id}:
 *   delete:
 *     tags: [Doctors]
 *     summary: Delete doctor by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Doctor ID
 *     responses:
 *       200:
 *         description: Doctor deleted
 *       404:
 *         description: Doctor not found
 *       500:
 *         description: Server error
 */
router.delete("/doctors/:id", authenticateToken, authorizeRoles("admin", "super_admin"), doctorController.deleteDoctor);

module.exports = router;
