const Joi = require("joi");

const validateUser = (user) => {
  const schema = Joi.object({
    username: Joi.string().min(3).max(50).required(),
    password: Joi.string().min(6).required(),
    firstname: Joi.string().required(),
    lastname: Joi.string().required(),
    birthday: Joi.date().allow(null),
    gender: Joi.string().valid("male", "female").allow(null),
    address: Joi.string().allow("", null),
    phone: Joi.string().allow("", null),
    avatar: Joi.string().allow("", null),
    role: Joi.string().valid("patient", "doctor", "admin", "super_admin"),
    isBlocked: Joi.boolean(),
  });

  return schema.validate(user);
};

const validateUserUpdate = (user) => {
  const schema = Joi.object({
    username: Joi.string().min(3).max(50),
    password: Joi.string().min(6),
    currentPassword: Joi.string().min(1).max(128),
    firstname: Joi.string(),
    lastname: Joi.string(),
    birthday: Joi.date().allow(null),
    gender: Joi.string().valid("male", "female").allow(null),
    address: Joi.string().allow("", null),
    phone: Joi.string().allow("", null),
    avatar: Joi.string().allow("", null),
    role: Joi.string().valid("patient", "doctor", "admin", "super_admin"),
    isBlocked: Joi.boolean(),
  }).min(1);

  return schema.validate(user);
};

module.exports = { validateUser, validateUserUpdate };
