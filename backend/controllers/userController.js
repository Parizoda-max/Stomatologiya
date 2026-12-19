const bcrypt = require("bcryptjs");
const { User } = require("../model");
const { UniqueConstraintError, ValidationError } = require("sequelize");
const {
  validateUser,
  validateUserUpdate,
} = require("../validation/userValidation");
const { Op } = require("sequelize");

exports.createUser = async (req, res) => {
  const { error } = validateUser(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const { password, ...data } = req.body;
    data.username = String(data.username).trim().toLowerCase();
    data.firstname = String(data.firstname).trim();
    data.lastname = String(data.lastname).trim();
    data.phone = data.phone ? String(data.phone).trim() : null;
    data.address = data.address ? String(data.address).trim() : null;

    const existing = await User.findOne({ where: { username: data.username } });
    if (existing) {
      return res.status(409).send("Username already exists");
    }

    data.passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create(data);
    const safeUser = user.toJSON();
    delete safeUser.passwordHash;
    res.status(201).send(safeUser);
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).send("Username already exists");
    }
    if (error instanceof ValidationError) {
      return res.status(400).send(error.errors.map((item) => item.message).join(", "));
    }
    console.error("Create user error:", error);
    return res.status(500).send("Internal server error");
  }
};

exports.getUser = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["passwordHash"] },
    });
    res.status(200).send(users);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["passwordHash"] },
    });
    if (!user) return res.status(404).send("User not found");
    res.status(200).send(user);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.updateUser = async (req, res) => {
  const { error } = validateUserUpdate(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).send("User not found");

    const isSelf = String(user.id) === String(req.user.id);
    if (isSelf && ("role" in req.body || "isBlocked" in req.body)) {
      return res.status(403).send("You cannot change your own role or block status");
    }

    const { password, currentPassword, ...data } = req.body;
    if (isSelf && password && !currentPassword) {
      return res.status(400).send("Current password is required to change your password");
    }
    if (currentPassword && !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).send("Current password is invalid");
    }
    if (password) data.passwordHash = await bcrypt.hash(password, 10);

    await user.update(data);
    const safeUser = user.toJSON();
    delete safeUser.passwordHash;
    res.status(200).send(safeUser);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).send("User not found");
    if (String(user.id) === String(req.user.id)) {
      return res.status(403).send("You cannot delete your own account");
    }

    const userData = user.toJSON();
    delete userData.passwordHash;

    await user.destroy();
    res.status(200).send(userData);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.searchUser = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).send("Search query is required");
    }

    const users = await User.findAll({
      where: {
        [Op.or]: [
          { username: { [Op.iLike]: `%${query}%` } },
          { firstname: { [Op.iLike]: `%${query}%` } },
          { lastname: { [Op.iLike]: `%${query}%` } },
        ],
      },
      attributes: { exclude: ["passwordHash"] },
    });

    res.status(200).send(users);
  } catch (error) {
    res.status(500).send(error.message);
  }
};
