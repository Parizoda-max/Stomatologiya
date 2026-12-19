const express = require("express");
const controller = require("../controllers/serviceController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Services
 *   description: Dental services and branch availability
 */

/**
 * @swagger
 * /api/services:
 *   post:
 *     tags: [Services]
 *     summary: Create a dental service
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [category, price, durationMin, titleUz, titleRu, titleEn, branchIds]
 *             properties:
 *               category:
 *                 type: string
 *               price:
 *                 type: integer
 *               durationMin:
 *                 type: integer
 *               titleUz:
 *                 type: string
 *               titleRu:
 *                 type: string
 *               titleEn:
 *                 type: string
 *               descUz:
 *                 type: string
 *               descRu:
 *                 type: string
 *               descEn:
 *                 type: string
 *               warrantyUz:
 *                 type: string
 *               warrantyRu:
 *                 type: string
 *               warrantyEn:
 *                 type: string
 *               protocol:
 *                 type: object
 *               branchIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       201:
 *         description: Service created with assigned branches
 *       400:
 *         description: Invalid input or unknown branch ID
 */
router.post("/services", authenticateToken, authorizeRoles("admin", "super_admin"), controller.createService);

/**
 * @swagger
 * /api/services:
 *   get:
 *     tags: [Services]
 *     summary: Get all services and their branches
 *     responses:
 *       200:
 *         description: Service list
 */
router.get("/services", controller.getServices);

/**
 * @swagger
 * /api/services/search:
 *   get:
 *     tags: [Services]
 *     summary: Search services by title or category
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Matching services
 *       400:
 *         description: Search query is required
 */
router.get("/services/search", controller.searchServices);

/**
 * @swagger
 * /api/services/{id}:
 *   get:
 *     tags: [Services]
 *     summary: Get a service and its branches
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Service
 *       404:
 *         description: Service not found
 */
router.get("/services/:id", controller.getServiceById);

/**
 * @swagger
 * /api/services/{id}:
 *   put:
 *     tags: [Services]
 *     summary: Update service fields or branch assignments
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
 *               category:
 *                 type: string
 *               price:
 *                 type: integer
 *               durationMin:
 *                 type: integer
 *               titleUz:
 *                 type: string
 *               titleRu:
 *                 type: string
 *               titleEn:
 *                 type: string
 *               descUz:
 *                 type: string
 *               descRu:
 *                 type: string
 *               descEn:
 *                 type: string
 *               warrantyUz:
 *                 type: string
 *               warrantyRu:
 *                 type: string
 *               warrantyEn:
 *                 type: string
 *               protocol:
 *                 type: object
 *               branchIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: Service updated
 *       400:
 *         description: Invalid input or unknown branch ID
 *       404:
 *         description: Service not found
 */
router.put("/services/:id", authenticateToken, authorizeRoles("admin", "super_admin"), controller.updateService);

/**
 * @swagger
 * /api/services/{id}:
 *   delete:
 *     tags: [Services]
 *     summary: Delete a service
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Service deleted
 *       404:
 *         description: Service not found
 *       409:
 *         description: Service is referenced by appointments
 */
router.delete("/services/:id", authenticateToken, authorizeRoles("admin", "super_admin"), controller.deleteService);

module.exports = router;
