const Joi = require("joi");

const validateService = (service) => {
  const schema = Joi.object({
    category: Joi.string().required(),
    price: Joi.number().integer().min(0).required(),
    durationMin: Joi.number().integer().min(1).required(),
    titleUz: Joi.string().required(),
    titleRu: Joi.string().required(),
    titleEn: Joi.string().required(),
    descUz: Joi.string().allow("", null),
    descRu: Joi.string().allow("", null),
    descEn: Joi.string().allow("", null),
    warrantyUz: Joi.string().allow("", null),
    warrantyRu: Joi.string().allow("", null),
    warrantyEn: Joi.string().allow("", null),
    protocol: Joi.object(),
    branchIds: Joi.array().items(Joi.number().integer()).required(),
  });

  return schema.validate(service);
};

const validateServiceUpdate = (service) => {
  const schema = Joi.object({
    category: Joi.string(),
    price: Joi.number().integer().min(0),
    durationMin: Joi.number().integer().min(1),
    titleUz: Joi.string(),
    titleRu: Joi.string(),
    titleEn: Joi.string(),
    descUz: Joi.string().allow("", null),
    descRu: Joi.string().allow("", null),
    descEn: Joi.string().allow("", null),
    warrantyUz: Joi.string().allow("", null),
    warrantyRu: Joi.string().allow("", null),
    warrantyEn: Joi.string().allow("", null),
    protocol: Joi.object(),
    branchIds: Joi.array().items(Joi.number().integer()),
  }).min(1);

  return schema.validate(service);
};

module.exports = { validateService, validateServiceUpdate };
