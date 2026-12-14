const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, AuditLog } = require("../model");
const { UniqueConstraintError, ValidationError } = require("sequelize");

const safeUser = (user) => {
  const value = user.toJSON();
  delete value.passwordHash;
  return value;
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).send("Username and password are required");

    const user = await User.findOne({ where: { username: String(username).trim().toLowerCase() } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).send("Username or password is invalid!");
    }
    if (user.isBlocked) return res.status(403).send("Account is blocked");

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET || "change-this-secret",
      { expiresIn: "7d" }
    );
    res.send({ success: true, token, user: safeUser(user) });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

exports.register = async (req, res) => {
  try {
    const username = String(req.body.username || "").trim().toLowerCase();
    if (!username || !req.body.password) return res.status(400).send("Username and password are required");
    if (await User.findOne({ where: { username } })) {
      return res.status(400).send("Username already exists");
    }
    const { password, ...profile } = req.body;
    const user = await User.create({
      ...profile,
      username,
      firstname: String(req.body.firstname || "").trim(),
      lastname: String(req.body.lastname || "").trim(),
      passwordHash: await bcrypt.hash(password, 12),
    });
    await AuditLog.create({ actorId: user.id, actor: user.username, action: "USER_REGISTER", target: user.username });
    res.status(201).send({ success: true, user: safeUser(user) });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      return res.status(409).send("Username already exists");
    }
    if (error instanceof ValidationError) {
      return res.status(400).send(error.errors.map((item) => item.message).join(", "));
    }
    console.error("Register error:", error);
    return res.status(500).send("Internal server error");
  }
};
