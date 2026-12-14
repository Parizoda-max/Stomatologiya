const { Op } = require("sequelize");
const { AuditLog, User } = require("../model");
const { validateAuditLog } = require("../validation/auditValidation");

exports.createAuditLog = async (req, res) => {
  const { error } = validateAuditLog(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    if (req.body.actorId) {
      const user = await User.findByPk(req.body.actorId);
      if (!user) return res.status(404).send("User not found");
    }

    const auditLog = await AuditLog.create(req.body);
    res.status(201).send(auditLog);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const auditLogs = await AuditLog.findAll({
      include: [{
        model: User,
        as: "actorUser",
        attributes: ["id", "username", "firstname", "lastname", "role"],
      }],
      order: [["createdAt", "DESC"]],
    });
    res.status(200).send(auditLogs);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getAuditLogById = async (req, res) => {
  try {
    const auditLog = await AuditLog.findByPk(req.params.id, {
      include: [{
        model: User,
        as: "actorUser",
        attributes: ["id", "username", "firstname", "lastname", "role"],
      }],
    });
    if (!auditLog) return res.status(404).send("Audit log not found");
    res.status(200).send(auditLog);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.searchAuditLogs = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).send("Search query is required");

    const auditLogs = await AuditLog.findAll({
      where: {
        [Op.or]: [
          { actor: { [Op.iLike]: `%${query}%` } },
          { action: { [Op.iLike]: `%${query}%` } },
          { target: { [Op.iLike]: `%${query}%` } },
        ],
      },
      include: [{
        model: User,
        as: "actorUser",
        attributes: ["id", "username", "firstname", "lastname", "role"],
      }],
      order: [["createdAt", "DESC"]],
    });
    res.status(200).send(auditLogs);
  } catch (error) {
    res.status(500).send(error.message);
  }
};
