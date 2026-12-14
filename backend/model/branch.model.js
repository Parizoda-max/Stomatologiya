module.exports = (sequelize, DataTypes) => {
  const Branch = sequelize.define(
    "Branch",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      nameUz: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      nameRu: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      nameEn: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      addressUz: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      addressRu: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      addressEn: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      hours: {
        type: DataTypes.STRING,
      },
      phone: {
        type: DataTypes.STRING,
      },
      is247: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      equipment: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        allowNull: false,
        defaultValue: [],
      },
    },
    {
      timestamps: true,
    },
  );

  Branch.associate = (models) => {
    Branch.hasMany(models.Doctor, {
      foreignKey: "branchId",
      as: "doctors",
    });
  };

  return Branch;
};
