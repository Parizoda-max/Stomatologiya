const Joi = require("joi");

const validateAppointment = (appointment) => {
  const schema = Joi.object({
    userId: Joi.number().integer().allow(null),
    patientName: Joi.string().required(),
    patientPhone: Joi.string().required(),
    branchId: Joi.number().integer().required(),
    serviceId: Joi.number().integer().required(),
    doctorId: Joi.number().integer().required(),
    toothNumber: Joi.number().integer().allow(null),
    date: Joi.date().required(),
    slot: Joi.string().required(),
    notes: Joi.string().allow(""),
  });

  return schema.validate(appointment);
};

const validateAppointmentUpdate = (appointment) => {
  const schema = Joi.object({
    userId: Joi.number().integer().allow(null),
    patientName: Joi.string(),
    patientPhone: Joi.string(),
    branchId: Joi.number().integer(),
    serviceId: Joi.number().integer(),
    doctorId: Joi.number().integer(),
    toothNumber: Joi.number().integer().allow(null),
    date: Joi.date(),
    slot: Joi.string(),
    notes: Joi.string().allow(""),
    status: Joi.string().valid("pending", "confirmed", "completed", "cancelled"),
  }).min(1);

  return schema.validate(appointment);
};

const validateAppointmentStatus = (appointment) => {
  const schema = Joi.object({
    status: Joi.string().valid("pending", "confirmed", "completed", "cancelled").required(),
  });

  return schema.validate(appointment);
};

module.exports = {
  validateAppointment,
  validateAppointmentUpdate,
  validateAppointmentStatus,
};
