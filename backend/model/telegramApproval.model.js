module.exports = (sequelize, DataTypes) => {
  const TelegramApproval = sequelize.define("TelegramApproval", {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    method: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    path: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    details: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: {},
    },
    status: {
      type: DataTypes.ENUM("pending", "approved", "rejected", "expired", "failed"),
      allowNull: false,
      defaultValue: "pending",
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    decidedBy: {
      type: DataTypes.STRING,
    },
  }, {
    tableName: "telegram_approvals",
    timestamps: true,
  });

  return TelegramApproval;
};
