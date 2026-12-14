module.exports = (sequelize, DataTypes) => {
  const Doctor = sequelize.define("Doctor", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    branchId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    license: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    experience: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    rating: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    languages: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: [],
    },
    specialtyUz: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    specialtyRu: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    specialtyEn: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    slots: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: [],
    },
  });
  Doctor.associate = (models) => {
    Doctor.belongsTo(models.User, {
      foreignKey: "userId",
      as: "user",
    });
    Doctor.belongsTo(models.Branch, {
      foreignKey: "branchId",
      as: "branch",
    });
    Doctor.hasMany(models.Appointment, {
      foreignKey: "doctorId",
      as: "appointments",
    });
  };

  return Doctor;
};
