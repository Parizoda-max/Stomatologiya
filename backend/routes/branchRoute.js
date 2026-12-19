const express = require("express");
const router = express.Router();
const branchController = require("../controllers/branchController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Branches
 *   description: Branch management
 */

/**
 * @swagger
 * /api/branches:
 *   post:
 *     tags: [Branches]
 *     summary: Create a new branch
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, nameUz, nameRu, nameEn, addressUz, addressRu, addressEn]
 *             properties:
 *               code:
 *                 type: string
 *               nameUz:
 *                 type: string
 *               nameRu:
 *                 type: string
 *               nameEn:
 *                 type: string
 *               addressUz:
 *                 type: string
 *               addressRu:
 *                 type: string
 *               addressEn:
 *                 type: string
 *               hours:
 *                 type: string
 *               phone:
 *                 type: string
 *               is247:
 *                 type: boolean
 *               equipment:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Branch created
 *       400:
 *         description: Invalid input
 *       500:
 *         description: Server error
 */
router.post("/branches", authenticateToken, authorizeRoles("admin", "super_admin"), branchController.createBranch);

/**
 * @swagger
 * /api/branches:
 *   get:
 *     tags: [Branches]
 *     summary: Get all branches
 *     responses:
 *       200:
 *         description: List of branches
 *       500:
 *         description: Server error
 */
router.get("/branches", branchController.getBranch);

/**
 * @swagger
 * /api/branches/search:
 *   get:
 *     tags: [Branches]
 *     summary: Search branches by code or name
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         required: true
 *         description: Search query for code, nameUz, nameRu or nameEn
 *     responses:
 *       200:
 *         description: List of branches matching the search query
 *       400:
 *         description: Search query is required
 *       500:
 *         description: Server error
 */
router.get("/branches/search", branchController.searchBranch);

/**
 * @swagger
 * /api/branches/{id}:
 *   get:
 *     tags: [Branches]
 *     summary: Get branch by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Branch ID
 *     responses:
 *       200:
 *         description: Branch details
 *       404:
 *         description: Branch not found
 *       500:
 *         description: Server error
 */
router.get("/branches/:id", branchController.getBranchById);

/**
 * @swagger
 * /api/branches/{id}:
 *   put:
 *     tags: [Branches]
 *     summary: Update branch by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Branch ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               code:
 *                 type: string
 *               nameUz:
 *                 type: string
 *               nameRu:
 *                 type: string
 *               nameEn:
 *                 type: string
 *               addressUz:
 *                 type: string
 *               addressRu:
 *                 type: string
 *               addressEn:
 *                 type: string
 *               hours:
 *                 type: string
 *               phone:
 *                 type: string
 *               is247:
 *                 type: boolean
 *               equipment:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Branch updated
 *       400:
 *         description: Invalid input
 *       404:
 *         description: Branch not found
 *       500:
 *         description: Server error
 */
router.put("/branches/:id", authenticateToken, authorizeRoles("admin", "super_admin"), branchController.updateBranch);

/**
 * @swagger
 * /api/branches/{id}:
 *   delete:
 *     tags: [Branches]
 *     summary: Delete branch by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Branch ID
 *     responses:
 *       200:
 *         description: Branch deleted
 *       404:
 *         description: Branch not found
 *       500:
 *         description: Server error
 */
router.delete("/branches/:id", authenticateToken, authorizeRoles("admin", "super_admin"), branchController.deleteBranch);

module.exports = router;
