// Demo data stays in localStorage; all business-data writes require Telegram approval from the backend.

import { BRANCHES, INITIAL_DOCTORS, INITIAL_SERVICES } from "../data/clinicData";

const STORAGE_KEYS = {
  users: "smilenetwork_v1_users",
  services: "smilenetwork_v1_services",
  appointments: "smilenetwork_v1_appointments",
  audit: "smilenetwork_v1_audit",
  session: "smilenetwork_v1_session",
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3333/api";

async function requestApproval(action, details = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/telegram/approval`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, details }),
    });
  } catch (_error) {
    return {
      success: false,
      status: 503,
      message: "Telegram tasdiqlash serveriga ulanib bo'lmadi",
    };
  }

  const responseText = await response.text();
  let result = {};
  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch (_error) {
    result = { message: responseText };
  }

  if (!response.ok) {
    return {
      success: false,
      status: response.status,
      message: result.message || responseText || "Telegram tasdig'i olinmadi",
    };
  }
  return { success: true, approvalId: result.approvalId };
}

// Lightweight client-side digest so passwords are never stored in plain text in localStorage
function hashDemoSecret(raw) {
  let hash = 2166136261;
  const input = `sn_salt_${raw}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h_${(hash >>> 0).toString(16)}`;
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeeded() {
  const existingUsers = readStore(STORAGE_KEYS.users, null);
  if (!existingUsers || existingUsers.length === 0) {
    const seedUsers = [
      {
        _id: "usr-super-1",
        username: "superadmin",
        passwordHash: hashDemoSecret("Admin123!"),
        firstname: "Akmal",
        lastname: "Sultonov",
        birthday: "1988-05-14",
        gender: "male",
        address: "Toshkent, Chilonzor 9",
        phone: "+998901112233",
        role: "super_admin",
        isBlocked: false,
        avatar: "",
        createdAt: "2026-01-10T09:00:00.000Z",
      },
      {
        _id: "usr-doc-1",
        username: "dr.azimov",
        passwordHash: hashDemoSecret("Doctor123!"),
        firstname: "Jasur",
        lastname: "Azimov",
        birthday: "1986-09-21",
        gender: "male",
        address: "Toshkent, Yunusobod 4",
        phone: "+998902223344",
        role: "doctor",
        isBlocked: false,
        avatar: "",
        createdAt: "2026-02-01T10:00:00.000Z",
      },
      {
        _id: "usr-pat-1",
        username: "dilnoza",
        passwordHash: hashDemoSecret("Patient123!"),
        firstname: "Dilnoza",
        lastname: "Karimova",
        birthday: "1996-03-11",
        gender: "female",
        address: "Toshkent, Mirzo Ulug'bek",
        phone: "+998903334455",
        role: "patient",
        isBlocked: false,
        avatar: "",
        createdAt: "2026-03-12T12:00:00.000Z",
      },
    ];
    writeStore(STORAGE_KEYS.users, seedUsers);
  }

  if (!readStore(STORAGE_KEYS.services, null)) {
    writeStore(STORAGE_KEYS.services, INITIAL_SERVICES);
  }

  if (!readStore(STORAGE_KEYS.appointments, null)) {
    const today = new Date().toISOString().slice(0, 10);
    writeStore(STORAGE_KEYS.appointments, [
      {
        id: "apt-1001",
        userId: "usr-pat-1",
        patientName: "Dilnoza Karimova",
        patientPhone: "+998903334455",
        branchId: "br-chilonzor",
        serviceId: "srv-caries-endo",
        doctorId: "doc-azimov",
        toothNumber: 16,
        date: today,
        slot: "11:00",
        notes: "Sovuq ichimlikka sezuvchanlik",
        status: "confirmed",
        createdAt: new Date().toISOString(),
      },
    ]);
  }

  if (!readStore(STORAGE_KEYS.audit, null)) {
    writeStore(STORAGE_KEYS.audit, [
      {
        id: "aud-1",
        actor: "superadmin",
        action: "SYSTEM_SEED",
        target: "SmileNetwork Pro",
        timestamp: new Date().toISOString(),
      },
    ]);
  }
}

ensureSeeded();

function addAudit(actor, action, target) {
  const logs = readStore(STORAGE_KEYS.audit, []);
  logs.unshift({
    id: `aud-${Date.now()}`,
    actor: actor || "system",
    action,
    target,
    timestamp: new Date().toISOString(),
  });
  writeStore(STORAGE_KEYS.audit, logs.slice(0, 100));
}

export const clinicApi = {
  // ---- Auth & Users (/users/*) ----
  async postRegister(payload) {
    ensureSeeded();
    const users = readStore(STORAGE_KEYS.users, []);
    const cleanUsername = String(payload.username || "").trim().toLowerCase();
    if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
      return {
        success: false,
        status: 400,
        message: "Bu nom bilan ro'yxatdan o'tgan foydalanuvchi mavjud",
      };
    }

    const approval = await requestApproval("Foydalanuvchini ro'yxatdan o'tkazish", {
      role: payload.role || "patient",
    });
    if (!approval.success) return approval;

    const newUser = {
      _id: `usr-${Date.now()}`,
      username: payload.username.trim(),
      passwordHash: hashDemoSecret(payload.password),
      firstname: (payload.firstname || "").trim(),
      lastname: (payload.lastname || "").trim(),
      birthday: payload.birthday || "",
      gender: payload.gender || "male",
      address: (payload.address || "").trim(),
      phone: (payload.phone || "").trim(),
      role: payload.role && ["patient", "doctor", "admin", "super_admin"].includes(payload.role)
        ? payload.role
        : "patient",
      isBlocked: false,
      avatar: "",
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeStore(STORAGE_KEYS.users, users);
    addAudit(newUser.username, "USER_REGISTER", newUser.username);
    return {
      success: true,
      status: 201,
      message: "Ro'yxatdan o'tish muvaffaqiyatli yakunlandi",
      user: sanitizeUser(newUser),
    };
  },

  async postLogin({ username, password }) {
    ensureSeeded();
    const users = readStore(STORAGE_KEYS.users, []);
    const target = users.find(
      (u) => u.username.toLowerCase() === String(username || "").trim().toLowerCase()
    );

    if (!target || target.passwordHash !== hashDemoSecret(password)) {
      return {
        success: false,
        status: 401,
        message: "Username or password is invalid!",
      };
    }
    if (target.isBlocked) {
      return {
        success: false,
        status: 403,
        message: "Account is blocked by Super Admin.",
      };
    }

    const token = btoa(
      JSON.stringify({ id: target._id, username: target.username, role: target.role, iat: Date.now() })
    );
    return {
      success: true,
      status: 200,
      message: "Token",
      token,
      user: sanitizeUser(target),
    };
  },

  async resetPasswordDemo({ username, code, newPassword }) {
    ensureSeeded();
    if (String(code).trim() !== "123456") {
      return { success: false, message: "Tasdiqlash kodi noto'g'ri (demo: 123456)" };
    }
    const users = readStore(STORAGE_KEYS.users, []);
    const idx = users.findIndex(
      (u) => u.username.toLowerCase() === String(username || "").trim().toLowerCase()
    );
    if (idx === -1) {
      return { success: false, message: "User not found" };
    }

    const approval = await requestApproval("Parolni tiklash");
    if (!approval.success) return approval;

    users[idx].passwordHash = hashDemoSecret(newPassword);
    writeStore(STORAGE_KEYS.users, users);
    addAudit(users[idx].username, "PASSWORD_RESET", users[idx].username);
    return { success: true, message: "Password updated successfully" };
  },

  async getUsers() {
    ensureSeeded();
    const users = readStore(STORAGE_KEYS.users, []);
    return {
      success: true,
      innerData: users.map(sanitizeUser),
    };
  },

  async searchUser(query) {
    ensureSeeded();
    const q = String(query || "").trim().toLowerCase();
    const users = readStore(STORAGE_KEYS.users, []);
    if (!q) return { success: true, innerData: users.map(sanitizeUser) };
    const filtered = users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        (u.firstname || "").toLowerCase().includes(q) ||
        (u.lastname || "").toLowerCase().includes(q)
    );
    return { success: true, innerData: filtered.map(sanitizeUser) };
  },

  async updateUser(id, updates, actorUsername = "user") {
    ensureSeeded();
    const users = readStore(STORAGE_KEYS.users, []);
    const idx = users.findIndex((u) => u._id === id);
    if (idx === -1) {
      return { success: false, status: 404, message: "User not found" };
    }

    const current = users[idx];
    if (updates.currentPassword !== undefined) {
      if (current.passwordHash !== hashDemoSecret(updates.currentPassword)) {
        return { success: false, status: 400, message: "Joriy parol noto'g'ri / Current password invalid" };
      }
    }

    if (updates.username && updates.username.trim().toLowerCase() !== current.username.toLowerCase()) {
      const taken = users.some(
        (u) => u._id !== id && u.username.toLowerCase() === updates.username.trim().toLowerCase()
      );
      if (taken) {
        return { success: false, status: 400, message: "Username already exists" };
      }
    }

    const approval = await requestApproval("Foydalanuvchi ma'lumotlarini o'zgartirish", {
      id,
      role: updates.role,
      status: updates.isBlocked === undefined ? undefined : updates.isBlocked ? "blocked" : "active",
    });
    if (!approval.success) return approval;

    const nextUser = {
      ...current,
      ...(updates.username !== undefined ? { username: updates.username.trim() } : {}),
      ...(updates.firstname !== undefined ? { firstname: updates.firstname.trim() } : {}),
      ...(updates.lastname !== undefined ? { lastname: updates.lastname.trim() } : {}),
      ...(updates.phone !== undefined ? { phone: updates.phone.trim() } : {}),
      ...(updates.address !== undefined ? { address: updates.address.trim() } : {}),
      ...(updates.birthday !== undefined ? { birthday: updates.birthday } : {}),
      ...(updates.gender !== undefined ? { gender: updates.gender } : {}),
      ...(updates.avatar !== undefined ? { avatar: updates.avatar } : {}),
      ...(updates.role !== undefined ? { role: updates.role } : {}),
      ...(updates.isBlocked !== undefined ? { isBlocked: updates.isBlocked } : {}),
      ...(updates.password ? { passwordHash: hashDemoSecret(updates.password) } : {}),
    };

    users[idx] = nextUser;
    writeStore(STORAGE_KEYS.users, users);
    addAudit(actorUsername, "USER_UPDATE", nextUser.username);
    return { success: true, status: 200, message: "User updated successfully", user: sanitizeUser(nextUser) };
  },

  async deleteUserById(id, actorId, actorUsername) {
    ensureSeeded();
    if (id === actorId) {
      return { success: false, status: 403, message: "Cannot delete active Super Admin" };
    }
    const users = readStore(STORAGE_KEYS.users, []);
    const target = users.find((u) => u._id === id);
    if (!target) return { success: false, status: 404, message: "User not found" };
    const approval = await requestApproval("Foydalanuvchini o'chirish", { id });
    if (!approval.success) return approval;

    writeStore(
      STORAGE_KEYS.users,
      users.filter((u) => u._id !== id)
    );
    addAudit(actorUsername, "USER_DELETE", target.username);
    return { success: true, message: "User deleted successfully" };
  },

  // ---- Branches, Doctors, Services ----
  getBranches() {
    return BRANCHES;
  },

  getDoctors() {
    return INITIAL_DOCTORS;
  },

  getServices() {
    ensureSeeded();
    return readStore(STORAGE_KEYS.services, INITIAL_SERVICES);
  },

  async saveService(serviceData, actorUsername) {
    const services = readStore(STORAGE_KEYS.services, INITIAL_SERVICES);
    if (serviceData.id) {
      const idx = services.findIndex((s) => s.id === serviceData.id);
      if (idx !== -1) {
        const approval = await requestApproval("Xizmat ma'lumotlarini o'zgartirish", {
          id: serviceData.id,
          category: serviceData.category,
          price: serviceData.price,
          durationMin: serviceData.durationMin,
        });
        if (!approval.success) return approval;

        services[idx] = { ...services[idx], ...serviceData };
        writeStore(STORAGE_KEYS.services, services);
        addAudit(actorUsername, "SERVICE_UPDATE", serviceData.id);
        return { success: true, services };
      }
    }
    const approval = await requestApproval("Yangi xizmat qo'shish", {
      category: serviceData.category,
      price: serviceData.price,
      durationMin: serviceData.durationMin,
    });
    if (!approval.success) return approval;

    const newSrv = {
      ...serviceData,
      id: `srv-${Date.now()}`,
      branches: serviceData.branches?.length ? serviceData.branches : BRANCHES.map((b) => b.id),
    };
    services.unshift(newSrv);
    writeStore(STORAGE_KEYS.services, services);
    addAudit(actorUsername, "SERVICE_CREATE", newSrv.id);
    return { success: true, services };
  },

  async deleteService(id, actorUsername) {
    const approval = await requestApproval("Xizmatni o'chirish", { id });
    if (!approval.success) return approval;

    const services = readStore(STORAGE_KEYS.services, INITIAL_SERVICES).filter((s) => s.id !== id);
    writeStore(STORAGE_KEYS.services, services);
    addAudit(actorUsername, "SERVICE_DELETE", id);
    return { success: true, services };
  },

  // ---- Appointments (with 409 slot double-booking guard) ----
  getAppointments() {
    ensureSeeded();
    return readStore(STORAGE_KEYS.appointments, []);
  },

  async createAppointment(payload) {
    ensureSeeded();
    const list = readStore(STORAGE_KEYS.appointments, []);
    const conflict = list.some(
      (a) =>
        a.status !== "cancelled" &&
        a.doctorId === payload.doctorId &&
        a.date === payload.date &&
        a.slot === payload.slot
    );

    if (conflict) {
      return { success: false, status: 409, message: "Slot already booked" };
    }

    const approval = await requestApproval("Qabulga yozilish", {
      userId: payload.userId,
      branchId: payload.branchId,
      serviceId: payload.serviceId,
      doctorId: payload.doctorId,
      date: payload.date,
      slot: payload.slot,
    });
    if (!approval.success) return approval;

    const record = {
      id: `apt-${Date.now()}`,
      ...payload,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    list.unshift(record);
    writeStore(STORAGE_KEYS.appointments, list);
    addAudit(payload.patientName, "APPOINTMENT_CREATE", `${payload.doctorId} ${payload.date} ${payload.slot}`);
    return { success: true, status: 201, appointment: record };
  },

  async updateAppointmentStatus(id, status, actorUsername) {
    const list = readStore(STORAGE_KEYS.appointments, []);
    const idx = list.findIndex((a) => a.id === id);
    if (idx === -1) {
      return { success: false, status: 404, message: "Appointment not found" };
    }

    const approval = await requestApproval("Qabul holatini o'zgartirish", { id, status });
    if (!approval.success) return approval;

    list[idx].status = status;
    writeStore(STORAGE_KEYS.appointments, list);
    addAudit(actorUsername, `APPOINTMENT_${status.toUpperCase()}`, id);
    return { success: true, appointments: list };
  },

  getAuditLogs() {
    ensureSeeded();
    return readStore(STORAGE_KEYS.audit, []);
  },

  // ---- Session Persistence ----
  getSavedSession() {
    return readStore(STORAGE_KEYS.session, null);
  },

  saveSession(sessionData, remember = true) {
    if (!sessionData) {
      localStorage.removeItem(STORAGE_KEYS.session);
      sessionStorage.removeItem(STORAGE_KEYS.session);
      return;
    }
    if (remember) {
      localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(sessionData));
    } else {
      sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify(sessionData));
      localStorage.removeItem(STORAGE_KEYS.session);
    }
  },

  getSessionAny() {
    try {
      const local = localStorage.getItem(STORAGE_KEYS.session);
      if (local) return JSON.parse(local);
      const sess = sessionStorage.getItem(STORAGE_KEYS.session);
      if (sess) return JSON.parse(sess);
      return null;
    } catch {
      return null;
    }
  },
};
