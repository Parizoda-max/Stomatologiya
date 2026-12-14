module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          len: [3, 50],
        },
      },
      passwordHash: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      firstname: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lastname: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      birthday: {
        type: DataTypes.DATEONLY,
      },
      gender: {
        type: DataTypes.ENUM("male", "female"),
      },
      address: {
        type: DataTypes.STRING,
      },
      phone: {
        type: DataTypes.STRING,
      },
      avatar: {
        type: DataTypes.STRING,
      },
      role: {
        type: DataTypes.ENUM("patient", "doctor", "admin", "super_admin"),
        allowNull: false,
        defaultValue: "patient",
      },
      isBlocked: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      timestamps: true,
    },
  );

  User.associate = (models) => {
    User.hasOne(models.Doctor, {
      foreignKey: "userId",
      as: "doctor",
    });
    User.hasMany(models.Appointment, {
      foreignKey: "userId",
      as: "appointments",
    });
    User.hasMany(models.AuditLog, {
      foreignKey: "actorId",
      as: "auditLogs",
    });
  };
  return User;
};
