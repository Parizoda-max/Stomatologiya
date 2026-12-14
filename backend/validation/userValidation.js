const Joi = require("joi");

const validateUser = (user) => {
  const schema = Joi.object({
    username: Joi.string().min(3).max(50).required(),
    password: Joi.string().min(6).required(),
    firstname: Joi.string().required(),
    lastname: Joi.string().required(),
    birthday: Joi.date(),
    gender: Joi.string().valid("male", "female"),
    address: Joi.string(),
    phone: Joi.string(),
    avatar: Joi.string(),
    role: Joi.string().valid("patient", "doctor", "admin", "super_admin"),
    isBlocked: Joi.boolean(),
  });

  return schema.validate(user);
};

const validateUserUpdate = (user) => {
  const schema = Joi.object({
    username: Joi.string().min(3).max(50),
    password: Joi.string().min(6),
    firstname: Joi.string(),
    lastname: Joi.string(),
    birthday: Joi.date(),
    gender: Joi.string().valid("male", "female"),
    address: Joi.string(),
    phone: Joi.string(),
    avatar: Joi.string(),
    role: Joi.string().valid("patient", "doctor", "admin", "super_admin"),
    isBlocked: Joi.boolean(),
  }).min(1);

  return schema.validate(user);
};

module.exports = { validateUser, validateUserUpdate };
