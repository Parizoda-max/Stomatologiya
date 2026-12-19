const jwt = require("jsonwebtoken");
const { User } = require("../model");
const { getJwtSecret } = require("../config/security");

async function authenticateToken(req, res, next) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).send("Authentication required");
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findByPk(payload.id);
    if (!user) return res.status(401).send("Invalid session");
    if (user.isBlocked) return res.status(403).send("Account is blocked");

    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
    };
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).send("Invalid or expired token");
    }
    return next(error);
  }
}

function optionalAuthentication(req, res, next) {
  if (!req.headers.authorization) return next();
  return authenticateToken(req, res, next);
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).send("Authentication required");
    if (!roles.includes(req.user.role)) return res.status(403).send("Insufficient permissions");
    return next();
  };
}

function authorizeSelfOrRoles(parameterName, ...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).send("Authentication required");
    if (roles.includes(req.user.role) || String(req.user.id) === String(req.params[parameterName])) {
      return next();
    }
    return res.status(403).send("Insufficient permissions");
  };
}

module.exports = {
  authenticateToken,
  optionalAuthentication,
  authorizeRoles,
  authorizeSelfOrRoles,
};
