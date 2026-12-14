const Joi = require("joi");

const validateDoctor = (doctor) => {
  const schema = Joi.object({
    userId: Joi.number().integer().required(),
    branchId: Joi.number().integer().required(),
    license: Joi.string().required(),
    experience: Joi.number().integer().min(0),
    rating: Joi.number().min(0).max(5),
    languages: Joi.array().items(Joi.string()),
    specialtyUz: Joi.string().required(),
    specialtyRu: Joi.string().required(),
    specialtyEn: Joi.string().required(),
    slots: Joi.array().items(Joi.string()),
  });

  return schema.validate(doctor);
};

const validateDoctorUpdate = (doctor) => {
  const schema = Joi.object({
    userId: Joi.number().integer(),
    branchId: Joi.number().integer(),
    license: Joi.string(),
    experience: Joi.number().integer().min(0),
    rating: Joi.number().min(0).max(5),
    languages: Joi.array().items(Joi.string()),
    specialtyUz: Joi.string(),
    specialtyRu: Joi.string(),
    specialtyEn: Joi.string(),
    slots: Joi.array().items(Joi.string()),
  }).min(1);

  return schema.validate(doctor);
};

module.exports = { validateDoctor, validateDoctorUpdate };
