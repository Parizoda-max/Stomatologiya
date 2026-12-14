const Joi = require("joi");

const validateAuditLog = (auditLog) => {
  const schema = Joi.object({
    actorId: Joi.number().integer().allow(null),
    actor: Joi.string().required(),
    action: Joi.string().required(),
    target: Joi.string().required(),
  });

  return schema.validate(auditLog);
};

module.exports = { validateAuditLog };
