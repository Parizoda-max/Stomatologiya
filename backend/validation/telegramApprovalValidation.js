const Joi = require("joi");

const validateTelegramApproval = (approval) => {
  const schema = Joi.object({
    action: Joi.string().valid(
      "Foydalanuvchini ro'yxatdan o'tkazish",
      "Parolni tiklash",
      "Foydalanuvchi ma'lumotlarini o'zgartirish",
      "Foydalanuvchini o'chirish",
      "Xizmat ma'lumotlarini o'zgartirish",
      "Yangi xizmat qo'shish",
      "Xizmatni o'chirish",
      "Qabulga yozilish",
      "Qabul holatini o'zgartirish"
    ).required(),
    details: Joi.object(),
  });

  return schema.validate(approval);
};

module.exports = { validateTelegramApproval };
