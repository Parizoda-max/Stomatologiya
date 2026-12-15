const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string, minLength: 3, maxLength: 50 }
 *               password: { type: string, minLength: 1, maxLength: 128 }
 *     responses:
 *       200: { description: JWT token and user }
 *       400: { description: Invalid input }
 *       401: { description: Invalid credentials }
 */
router.post("/auth/login", authController.login);

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a patient account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password, firstname, lastname]
 *             properties:
 *               username: { type: string, minLength: 3, maxLength: 30 }
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 maxLength: 30
 *                 description: Must include a letter, a number, and a special character
 *               confirmPassword: { type: string }
 *               firstname: { type: string, minLength: 1, maxLength: 100 }
 *               lastname: { type: string, minLength: 1, maxLength: 100 }
 *               birthday: { type: string, format: date }
 *               gender: { type: string, enum: [male, female] }
 *               address: { type: string, maxLength: 500 }
 *               phone: { type: string, pattern: '^\+998[0-9]{9}$' }
 *     responses:
 *       201: { description: User registered }
 *       400: { description: Invalid input }
 */
router.post("/auth/register", authController.register);

module.exports = router;
