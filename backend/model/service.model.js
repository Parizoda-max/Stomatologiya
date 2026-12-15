module.exports = (sequelize, DataTypes) => {
  const Service = sequelize.define("Service", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    price: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    durationMin: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30,
    },
    titleUz: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    titleRu: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    titleEn: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    descUz: {
      type: DataTypes.TEXT,
    },
    descRu: {
      type: DataTypes.TEXT,
    },
    descEn: {
      type: DataTypes.TEXT,
    },
    warrantyUz: {
      type: DataTypes.STRING,
    },
    warrantyRu: {
      type: DataTypes.STRING,
    },
    warrantyEn: {
      type: DataTypes.STRING,
    },
    protocol: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
  }, {
    tableName: "services",
    timestamps: true,
  });

  Service.associate = (models) => {
    Service.belongsToMany(models.Branch, {
      through: "service_branches",
      as: "branches",
      foreignKey: "serviceId",
      otherKey: "branchId",
    });
    Service.hasMany(models.Appointment, {
      foreignKey: "serviceId",
      as: "appointments",
    });
  };

  return Service;
};
