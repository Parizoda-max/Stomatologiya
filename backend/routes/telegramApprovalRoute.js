const express = require("express");
const controller = require("../controllers/telegramApprovalController");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Telegram
 *   description: Owner approval requests
 */

/**
 * @swagger
 * /api/telegram/approval:
 *   post:
 *     tags: [Telegram]
 *     summary: Request Telegram approval before a browser-side change
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [action]
 *             properties:
 *               action:
 *                 type: string
 *               details:
 *                 type: object
 *     responses:
 *       200:
 *         description: Owner approved the action
 *       403:
 *         description: Owner rejected the action
 *       504:
 *         description: Approval timed out
 *       503:
 *         description: Telegram bot is not configured
 */
router.post("/telegram/approval", controller.requestApproval);

module.exports = router;
