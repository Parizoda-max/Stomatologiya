module.exports = (sequelize, DataTypes) => {
  const Appointment = sequelize.define("Appointment", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    patientName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    patientPhone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    branchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    serviceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    doctorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    toothNumber: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    slot: {
      type: DataTypes.STRING(5),
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      defaultValue: "",
    },
    status: {
      type: DataTypes.ENUM("pending", "confirmed", "completed", "cancelled"),
      allowNull: false,
      defaultValue: "pending",
    },
  }, {
    tableName: "appointments",
    timestamps: true,
    indexes: [
      { fields: ["doctorId", "date", "slot"] },
    ],
  });

  Appointment.associate = (models) => {
    Appointment.belongsTo(models.User, {
      foreignKey: "userId",
      as: "patient",
    });
    Appointment.belongsTo(models.Branch, {
      foreignKey: "branchId",
      as: "branch",
    });
    Appointment.belongsTo(models.Doctor, {
      foreignKey: "doctorId",
      as: "doctor",
    });
    Appointment.belongsTo(models.Service, {
      foreignKey: "serviceId",
      as: "service",
    });
  };

  return Appointment;
};
