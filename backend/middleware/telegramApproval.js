const {
  createApprovalRequest,
  waitForApproval,
  sendApprovalResult,
} = require("../services/telegramBot");

module.exports = async (req, res, next) => {
  if (req.method === "OPTIONS" || (req.method === "POST" && req.path === "/auth/login")) {
    return next();
  }

  try {
    const approval = await createApprovalRequest({
      action: `${req.method} request`,
      method: req.method,
      path: req.path,
      details: req.body,
    });
    const status = await waitForApproval(approval);

    if (status === "rejected") {
      return res.status(403).send("Action rejected by owner");
    }
    if (status !== "approved") {
      return res.status(504).send("Approval timed out; action was not performed");
    }

    res.on("finish", () => {
      sendApprovalResult(approval, res.statusCode);
    });
    return next();
  } catch (error) {
    return res.status(error.status || 503).send(error.message);
  }
};
