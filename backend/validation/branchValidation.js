const Joi = require("joi");

const validateBranch = (branch) => {
  const schema = Joi.object({
    code: Joi.string().required(),
    nameUz: Joi.string().required(),
    nameRu: Joi.string().required(),
    nameEn: Joi.string().required(),
    addressUz: Joi.string().required(),
    addressRu: Joi.string().required(),
    addressEn: Joi.string().required(),
    hours: Joi.string().allow("", null),
    phone: Joi.string().allow("", null),
    is247: Joi.boolean(),
    equipment: Joi.array().items(Joi.string()),
  });

  return schema.validate(branch);
};

const validateBranchUpdate = (branch) => {
  const schema = Joi.object({
    code: Joi.string(),
    nameUz: Joi.string(),
    nameRu: Joi.string(),
    nameEn: Joi.string(),
    addressUz: Joi.string(),
    addressRu: Joi.string(),
    addressEn: Joi.string(),
    hours: Joi.string().allow("", null),
    phone: Joi.string().allow("", null),
    is247: Joi.boolean(),
    equipment: Joi.array().items(Joi.string()),
  }).min(1);

  return schema.validate(branch);
};

module.exports = { validateBranch, validateBranchUpdate };
