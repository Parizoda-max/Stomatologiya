// Validation, formatting, and avatar image compression helpers

export const PHONE_REGEX = /^\+998\d{9}$/;
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+{}[\]:;<>,.?~\\/-]).{8,30}$/;

export function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function isValidUsername(username) {
  return typeof username === "string" && username.trim().length >= 3 && username.trim().length <= 30;
}

export function isValidPhone(phone) {
  return typeof phone === "string" && PHONE_REGEX.test(phone.trim());
}

export function isValidPassword(password) {
  return typeof password === "string" && PASSWORD_REGEX.test(password);
}

export function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score += 1;
  if (/[!@#$%^&*()_+{}[\]:;<>,.?~\\/-]/.test(password)) score += 1;
  if (password.length >= 12 && /[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  return Math.min(score, 3);
}

export function formatPrice(amount, lang = "uz") {
  const localeMap = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" };
  return new Intl.NumberFormat(localeMap[lang] || "uz-UZ").format(Number(amount) || 0);
}

export function formatDate(dateStr, lang = "uz") {
  if (!dateStr) return "";
  const localeMap = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" };
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return new Intl.DateTimeFormat(localeMap[lang] || "uz-UZ", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(dt);
}

export async function compressAvatarFile(file) {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error("JPG, PNG, WebP only");
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Max file size is 2MB");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/webp", 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
