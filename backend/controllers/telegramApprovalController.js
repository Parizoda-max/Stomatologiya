const {
  createApprovalRequest,
  waitForApproval,
} = require("../services/telegramBot");
const { validateTelegramApproval } = require("../validation/telegramApprovalValidation");

exports.requestApproval = async (req, res) => {
  const { error } = validateTelegramApproval(req.body);
  if (error) return res.status(400).send(error.details[0].message);

  try {
    const approval = await createApprovalRequest({
      action: req.body.action,
      method: "WEB",
      path: "localStorage update",
      details: req.body.details,
    });
    const status = await waitForApproval(approval);

    if (status === "approved") {
      return res.status(200).send({
        success: true,
        approvalId: approval.id,
      });
    }
    if (status === "rejected") {
      return res.status(403).send("Action rejected by owner");
    }
    return res.status(504).send("Approval timed out; action was not performed");
  } catch (error) {
    return res.status(error.status || 503).send(error.message);
  }
};
