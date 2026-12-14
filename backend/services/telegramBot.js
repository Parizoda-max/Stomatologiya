const { Op } = require("sequelize");
const { TelegramApproval } = require("../model");

const botToken = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;
const adminUserId = process.env.TELEGRAM_ADMIN_USER_ID;
const approvalTimeoutMs = 3 * 60 * 1000;
const allowedDetails = [
  "id",
  "userId",
  "branchId",
  "doctorId",
  "serviceId",
  "date",
  "slot",
  "status",
  "role",
  "category",
  "price",
  "durationMin",
];

let polling = false;
let updateOffset = 0;

exports.isTelegramConfigured = () =>
  Boolean(botToken && chatId && adminUserId);

exports.getSafeDetails = (details) => {
  const safeDetails = {};
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    return safeDetails;
  }

  allowedDetails.forEach((key) => {
    const value = details[key];
    if (typeof value === "string") {
      safeDetails[key] = value.replace(/[\r\n]+/g, " ").slice(0, 80);
    } else if (typeof value === "number" && Number.isFinite(value)) {
      safeDetails[key] = value;
    } else if (typeof value === "boolean") {
      safeDetails[key] = value;
    }
  });
  return safeDetails;
};

async function telegramRequest(method, body) {
  let response;
  try {
    response = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (_error) {
    throw new Error("Telegram Bot API is unreachable");
  }

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.description || "Telegram Bot API request failed");
  }
  return result.result;
}

function approvalText(approval) {
  const details = Object.entries(approval.details || {})
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
  return [
    "Approval requested",
    `Action: ${approval.action}`,
    `Request: ${approval.method} ${approval.path}`,
    details,
    `ID: ${approval.id}`,
    "Approve or reject this action:",
  ].filter(Boolean).join("\n");
}

exports.createApprovalRequest = async ({ action, method, path, details }) => {
  if (!exports.isTelegramConfigured()) {
    const error = new Error("Telegram approval is not configured");
    error.status = 503;
    throw error;
  }

  const activeRequests = await TelegramApproval.count({
    where: {
      status: "pending",
      expiresAt: { [Op.gt]: new Date() },
    },
  });
  if (activeRequests >= 20) {
    const error = new Error("Too many pending approval requests");
    error.status = 429;
    throw error;
  }

  const approval = await TelegramApproval.create({
    action,
    method,
    path,
    details: exports.getSafeDetails(details),
    expiresAt: new Date(Date.now() + approvalTimeoutMs),
  });

  try {
    await telegramRequest("sendMessage", {
      chat_id: chatId,
      text: approvalText(approval),
      reply_markup: {
        inline_keyboard: [[
          { text: "Approve", callback_data: `approve:${approval.id}` },
          { text: "Reject", callback_data: `reject:${approval.id}` },
        ]],
      },
    });
  } catch (error) {
    await approval.update({ status: "failed" });
    throw error;
  }

  return approval;
};

exports.waitForApproval = async (approval) => {
  while (Date.now() < new Date(approval.expiresAt).getTime()) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await approval.reload();
    if (approval.status !== "pending") return approval.status;
  }

  await approval.update({ status: "expired" });
  return "expired";
};

async function answerCallback(callbackId, text) {
  await telegramRequest("answerCallbackQuery", {
    callback_query_id: callbackId,
    text,
  });
}

async function handleCallback(callback) {
  const callbackMessage = callback.message;
  if (
    String(callback.from.id) !== String(adminUserId) ||
    !callbackMessage ||
    String(callbackMessage.chat.id) !== String(chatId)
  ) {
    await answerCallback(callback.id, "Not authorized");
    return;
  }

  const [decision, approvalId] = String(callback.data || "").split(":");
  if (!["approve", "reject"].includes(decision) || !approvalId) {
    await answerCallback(callback.id, "Invalid request");
    return;
  }

  const approval = await TelegramApproval.findByPk(approvalId);
  if (!approval || approval.status !== "pending") {
    await answerCallback(callback.id, "Request is no longer pending");
    return;
  }

  if (new Date(approval.expiresAt).getTime() <= Date.now()) {
    await approval.update({ status: "expired" });
    await answerCallback(callback.id, "Request expired");
    return;
  }

  const status = decision === "approve" ? "approved" : "rejected";
  await approval.update({
    status,
    decidedBy: String(callback.from.id),
  });
  await answerCallback(callback.id, status === "approved" ? "Approved" : "Rejected");
  try {
    await telegramRequest("editMessageText", {
      chat_id: callbackMessage.chat.id,
      message_id: callbackMessage.message_id,
      text: `${approvalText(approval)}\n\nStatus: ${status}`,
    });
  } catch (error) {
    console.error("Telegram approval message update failed:", error.message);
  }
}

async function handleMessage(message) {
  if (
    String(message.from.id) !== String(adminUserId) ||
    String(message.chat.id) !== String(chatId)
  ) {
    return;
  }

  if (String(message.text || "").trim() === "/start") {
    await telegramRequest("sendMessage", {
      chat_id: chatId,
      text: "Telegram tasdiqlash botiga xush kelibsiz. Ro'yxatga olish va boshqa himoyalangan amallar uchun tasdiqlash xabarlari shu yerga keladi.",
    });
  }
}

async function pollUpdates() {
  while (polling) {
    try {
      const updates = await telegramRequest("getUpdates", {
        offset: updateOffset,
        timeout: 20,
        allowed_updates: ["callback_query", "message"],
      });

      for (const update of updates) {
        updateOffset = update.update_id + 1;
        if (update.callback_query) {
          await handleCallback(update.callback_query);
        }
        if (update.message) {
          await handleMessage(update.message);
        }
      }
    } catch (error) {
      console.error("Telegram bot polling failed:", error.message);
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
}

exports.startTelegramBot = async () => {
  if (!exports.isTelegramConfigured()) {
    console.warn("Telegram approvals are disabled; API changes will be blocked.");
    return;
  }
  if (polling) return;

  polling = true;
  pollUpdates();
};

exports.sendApprovalResult = async (approval, statusCode) => {
  if (!exports.isTelegramConfigured()) return;
  try {
    await telegramRequest("sendMessage", {
      chat_id: chatId,
      text: `Request ${approval.id} completed with HTTP ${statusCode}.`,
    });
  } catch (error) {
    console.error("Telegram result notification failed:", error.message);
  }
};
