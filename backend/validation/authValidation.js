const Joi = require("joi");

const passwordPattern =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+{}[\]:;<>,.?~\\/-]).{8,30}$/;

const validateLogin = (credentials) => {
  const schema = Joi.object({
    username: Joi.string().trim().lowercase().min(3).max(50).required(),
    password: Joi.string().min(1).max(128).required(),
  });

  return schema.validate(credentials);
};

const validateRegister = (user) => {
  const schema = Joi.object({
    username: Joi.string().trim().lowercase().min(3).max(30).required(),
    password: Joi.string().pattern(passwordPattern).required(),
    confirmPassword: Joi.string().valid(Joi.ref("password")),
    firstname: Joi.string().trim().min(1).max(100).required(),
    lastname: Joi.string().trim().min(1).max(100).required(),
    birthday: Joi.date().iso().empty(""),
    gender: Joi.string().valid("male", "female"),
    address: Joi.string().trim().max(500).allow(""),
    phone: Joi.string().trim().pattern(/^\+998\d{9}$/).allow(""),
  });

  return schema.validate(user);
};

module.exports = { validateLogin, validateRegister };
