const Sequelize = require("sequelize");
const sequelize = require("../config/database");

const User = require("./user.models")(sequelize, Sequelize);
const Branch = require("./branch.model")(sequelize, Sequelize);
const Doctor = require("./doctor.model")(sequelize, Sequelize);
const Service = require("./service.model")(sequelize, Sequelize);
const Appointment = require("./appointment.model")(sequelize, Sequelize);
const AuditLog = require("./audit.model")(sequelize, Sequelize);
const TelegramApproval = require("./telegramApproval.model")(sequelize, Sequelize);

User.associate(sequelize.models);
Branch.associate(sequelize.models);
Doctor.associate(sequelize.models);
Service.associate(sequelize.models);
Appointment.associate(sequelize.models);
AuditLog.associate(sequelize.models);

module.exports = {
  User,
  Branch,
  Doctor,
  Service,
  Appointment,
  AuditLog,
  TelegramApproval,
  sequelize,
};
