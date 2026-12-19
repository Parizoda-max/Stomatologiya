const express = require("express");
const controller = require("../controllers/auditController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Audit
 *   description: Append-only audit history
 */

/**
 * @swagger
 * /api/audit:
 *   post:
 *     tags: [Audit]
 *     summary: Add an audit event
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [actor, action, target]
 *             properties:
 *               actorId:
 *                 type: integer
 *                 nullable: true
 *               actor:
 *                 type: string
 *               action:
 *                 type: string
 *               target:
 *                 type: string
 *     responses:
 *       201:
 *         description: Audit event created
 *       400:
 *         description: Invalid input or actorId
 */
router.post("/audit", authenticateToken, authorizeRoles("super_admin"), controller.createAuditLog);

/**
 * @swagger
 * /api/audit:
 *   get:
 *     tags: [Audit]
 *     summary: Get audit events
 *     parameters:
 *       - in: query
 *         name: actorId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 200
 *     responses:
 *       200:
 *         description: Audit event list, newest first
 */
router.get("/audit", authenticateToken, authorizeRoles("super_admin"), controller.getAuditLogs);

/**
 * @swagger
 * /api/audit/search:
 *   get:
 *     tags: [Audit]
 *     summary: Search audit events
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Matching events
 *       400:
 *         description: Search query is required
 */
router.get("/audit/search", authenticateToken, authorizeRoles("super_admin"), controller.searchAuditLogs);

/**
 * @swagger
 * /api/audit/{id}:
 *   get:
 *     tags: [Audit]
 *     summary: Get an audit event
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Audit event
 *       404:
 *         description: Audit event not found
 */
router.get("/audit/:id", authenticateToken, authorizeRoles("super_admin"), controller.getAuditLogById);

module.exports = router;
