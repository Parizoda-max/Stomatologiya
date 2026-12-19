const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3333/api").replace(/\/$/, "");
const SESSION_KEY = "smilenetwork_v2_session";
const LEGACY_SESSION_KEY = "smilenetwork_v1_session";

function getStoredToken() {
  try {
    localStorage.removeItem(LEGACY_SESSION_KEY);
    sessionStorage.removeItem(LEGACY_SESSION_KEY);
    const saved = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    const token = saved ? JSON.parse(saved)?.token : null;
    return token?.split(".").length === 3 ? token : null;
  } catch {
    return null;
  }
}

async function requestApi(path, options = {}) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const body = await response.text();
  let result = null;
  if (body) {
    try {
      result = JSON.parse(body);
    } catch {
      result = body;
    }
  }
  if (!response.ok) {
    const message = typeof result === "string" ? result : result?.message;
    const error = new Error(message || `API request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return result;
}

function jsonBody(value) {
  return { headers: { "Content-Type": "application/json" }, body: JSON.stringify(value) };
}

function mapUser(user) {
  if (!user) return null;
  return { ...user, _id: user.id ?? user._id };
}

function mapBranch(branch) {
  return {
    ...branch,
    id: String(branch.id),
    name: { uz: branch.nameUz, ru: branch.nameRu, en: branch.nameEn },
    address: { uz: branch.addressUz, ru: branch.addressRu, en: branch.addressEn },
    equipment: branch.equipment || [],
  };
}

function mapDoctor(doctor) {
  const account = doctor.user || {};
  const fullName = [account.firstname, account.lastname].filter(Boolean).join(" ");
  return {
    ...doctor,
    id: String(doctor.id),
    userId: doctor.userId == null ? undefined : String(doctor.userId),
    branchId: String(doctor.branchId),
    name: fullName ? `Dr. ${fullName}` : account.username || "",
    specialty: {
      uz: doctor.specialtyUz,
      ru: doctor.specialtyRu,
      en: doctor.specialtyEn,
    },
    languages: doctor.languages || [],
    slots: doctor.slots || [],
  };
}

function mapService(service) {
  return {
    ...service,
    id: String(service.id),
    branches: (service.branches || []).map((branch) => String(branch.id)),
    title: { uz: service.titleUz, ru: service.titleRu, en: service.titleEn },
    desc: { uz: service.descUz || "", ru: service.descRu || "", en: service.descEn || "" },
    warranty: {
      uz: service.warrantyUz || "",
      ru: service.warrantyRu || "",
      en: service.warrantyEn || "",
    },
    protocol: service.protocol || {},
  };
}

function mapAppointment(appointment) {
  return {
    ...appointment,
    id: String(appointment.id),
    userId: appointment.userId == null ? null : String(appointment.userId),
    branchId: String(appointment.branchId),
    serviceId: String(appointment.serviceId),
    doctorId: String(appointment.doctorId),
    patient: mapUser(appointment.patient),
    doctor: appointment.doctor ? mapDoctor(appointment.doctor) : undefined,
    branch: appointment.branch ? mapBranch(appointment.branch) : undefined,
    service: appointment.service ? mapService(appointment.service) : undefined,
    createdAt: appointment.createdAt,
  };
}

function mapAuditLog(log) {
  return {
    ...log,
    id: String(log.id),
    actorId: log.actorId == null ? null : String(log.actorId),
    timestamp: log.createdAt,
  };
}

function servicePayload(serviceData, branchIds) {
  const title = serviceData.title || {};
  const desc = serviceData.desc || {};
  const warranty = serviceData.warranty || {};
  return {
    category: serviceData.category,
    price: Number(serviceData.price),
    durationMin: Number(serviceData.durationMin),
    titleUz: serviceData.titleUz || title.uz || "",
    titleRu: serviceData.titleRu || title.ru || "",
    titleEn: serviceData.titleEn || title.en || "",
    descUz: serviceData.descUz || desc.uz || "",
    descRu: serviceData.descRu || desc.ru || "",
    descEn: serviceData.descEn || desc.en || "",
    warrantyUz: serviceData.warrantyUz || warranty.uz || "",
    warrantyRu: serviceData.warrantyRu || warranty.ru || "",
    warrantyEn: serviceData.warrantyEn || warranty.en || "",
    protocol: serviceData.protocol || {},
    branchIds: branchIds.map(Number),
  };
}

function branchPayload(branch) {
  return {
    code: branch.code,
    nameUz: branch.nameUz || branch.name?.uz || "",
    nameRu: branch.nameRu || branch.name?.ru || "",
    nameEn: branch.nameEn || branch.name?.en || "",
    addressUz: branch.addressUz || branch.address?.uz || "",
    addressRu: branch.addressRu || branch.address?.ru || "",
    addressEn: branch.addressEn || branch.address?.en || "",
    hours: branch.hours || "",
    phone: branch.phone || "",
    is247: Boolean(branch.is247),
    equipment: branch.equipment || [],
  };
}

function doctorPayload(doctor) {
  return {
    userId: Number(doctor.userId),
    branchId: Number(doctor.branchId),
    license: doctor.license,
    experience: Number(doctor.experience) || 0,
    rating: Number(doctor.rating) || 0,
    languages: doctor.languages || [],
    specialtyUz: doctor.specialtyUz || doctor.specialty?.uz || "",
    specialtyRu: doctor.specialtyRu || doctor.specialty?.ru || "",
    specialtyEn: doctor.specialtyEn || doctor.specialty?.en || "",
    slots: doctor.slots || [],
  };
}

export const clinicApi = {
  async postRegister(payload) {
    try {
      const result = await requestApi("/auth/register", {
        method: "POST",
        ...jsonBody(payload),
      });
      return { success: true, status: 201, ...result, user: mapUser(result.user) };
    } catch (error) {
      return { success: false, status: error.status, message: error.message };
    }
  },

  async postLogin(credentials) {
    try {
      const result = await requestApi("/auth/login", {
        method: "POST",
        ...jsonBody(credentials),
      });
      return { success: true, status: 200, ...result, user: mapUser(result.user) };
    } catch (error) {
      return { success: false, status: error.status, message: error.message };
    }
  },

  async postSignOut() {
    return { success: true };
  },

  async resetPasswordDemo() {
    return {
      success: false,
      message: "Parolni tiklash uchun serverda tasdiqlash xizmati sozlanmagan.",
    };
  },

  async getUsers() {
    const users = await requestApi("/users");
    return { success: true, innerData: users.map(mapUser) };
  },

  async getUser(id) {
    return mapUser(await requestApi(`/users/${id}`));
  },

  async searchUser(query) {
    const users = query
      ? await requestApi(`/users/search?query=${encodeURIComponent(query)}`)
      : await requestApi("/users");
    return { success: true, innerData: users.map(mapUser) };
  },

  async createUser(payload) {
    try {
      const result = await requestApi("/users", { method: "POST", ...jsonBody(payload) });
      return { success: true, status: 201, user: mapUser(result) };
    } catch (error) {
      return { success: false, status: error.status, message: error.message };
    }
  },

  async updateUser(id, updates) {
    const payload = { ...updates };
    for (const field of ["birthday", "gender", "address", "phone", "avatar"]) {
      if (payload[field] === "") payload[field] = null;
    }
    if (typeof payload.username === "string") payload.username = payload.username.trim();
    try {
      const result = await requestApi(`/users/${id}`, {
        method: "PUT",
        ...jsonBody(payload),
      });
      return { success: true, status: 200, user: mapUser(result) };
    } catch (error) {
      return { success: false, status: error.status, message: error.message };
    }
  },

  async deleteUserById(id, actorId) {
    if (String(id) === String(actorId)) {
      return { success: false, status: 403, message: "Cannot delete active Super Admin" };
    }
    try {
      await requestApi(`/users/${id}`, { method: "DELETE" });
      return { success: true };
    } catch (error) {
      return { success: false, status: error.status, message: error.message };
    }
  },

  async getBranches() {
    return (await requestApi("/branches")).map(mapBranch);
  },

  async getBranch(id) {
    return mapBranch(await requestApi(`/branches/${id}`));
  },

  async createBranch(branch) {
    return mapBranch(await requestApi("/branches", { method: "POST", ...jsonBody(branchPayload(branch)) }));
  },

  async updateBranch(id, branch) {
    return mapBranch(await requestApi(`/branches/${id}`, { method: "PUT", ...jsonBody(branchPayload(branch)) }));
  },

  async deleteBranch(id) {
    await requestApi(`/branches/${id}`, { method: "DELETE" });
    return { success: true };
  },

  async searchBranches(query) {
    return (await requestApi(`/branches/search?query=${encodeURIComponent(query)}`)).map(mapBranch);
  },

  async getDoctors() {
    return (await requestApi("/doctors")).map(mapDoctor);
  },

  async getDoctor(id) {
    return mapDoctor(await requestApi(`/doctors/${id}`));
  },

  async createDoctor(doctor) {
    return mapDoctor(await requestApi("/doctors", { method: "POST", ...jsonBody(doctorPayload(doctor)) }));
  },

  async updateDoctor(id, doctor) {
    return mapDoctor(await requestApi(`/doctors/${id}`, { method: "PUT", ...jsonBody(doctorPayload(doctor)) }));
  },

  async deleteDoctor(id) {
    await requestApi(`/doctors/${id}`, { method: "DELETE" });
    return { success: true };
  },

  async searchDoctors(query) {
    return (await requestApi(`/doctors/search?query=${encodeURIComponent(query)}`)).map(mapDoctor);
  },

  async getServices() {
    return (await requestApi("/services")).map(mapService);
  },

  async getService(id) {
    return mapService(await requestApi(`/services/${id}`));
  },

  async searchServices(query) {
    return (await requestApi(`/services/search?query=${encodeURIComponent(query)}`)).map(mapService);
  },

  async saveService(serviceData) {
    const branches = await requestApi("/branches");
    if (!branches.length) {
      throw new Error("Cannot save service: no branches are configured in the database.");
    }
    const payload = servicePayload(serviceData, branches.map((branch) => branch.id));
    const path = serviceData.id ? `/services/${serviceData.id}` : "/services";
    const result = await requestApi(path, {
      method: serviceData.id ? "PUT" : "POST",
      ...jsonBody(payload),
    });
    return { success: true, service: mapService(result) };
  },

  async deleteService(id) {
    await requestApi(`/services/${id}`, { method: "DELETE" });
    return { success: true };
  },

  async getAppointments(filters = {}) {
    const query = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value != null && value !== "")
    ).toString();
    const appointments = await requestApi(`/appointments${query ? `?${query}` : ""}`);
    return appointments.map(mapAppointment);
  },

  async getBookedSlots(doctorId, date) {
    return requestApi(
      `/appointments/availability?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`
    );
  },

  async getAppointment(id) {
    return mapAppointment(await requestApi(`/appointments/${id}`));
  },

  async createAppointment(payload) {
    try {
      const result = await requestApi("/appointments", {
        method: "POST",
        ...jsonBody({
          ...payload,
          userId: payload.userId && payload.userId !== "guest" ? Number(payload.userId) : null,
          branchId: Number(payload.branchId),
          serviceId: Number(payload.serviceId),
          doctorId: Number(payload.doctorId),
        }),
      });
      return { success: true, status: 201, appointment: mapAppointment(result) };
    } catch (error) {
      return { success: false, status: error.status, message: error.message };
    }
  },

  async updateAppointmentStatus(id, status) {
    try {
      const result = await requestApi(`/appointments/${id}/status`, {
        method: "PATCH",
        ...jsonBody({ status }),
      });
      return {
        success: true,
        appointment: mapAppointment(result),
        appointments: await clinicApi.getAppointments(),
      };
    } catch (error) {
      return { success: false, status: error.status, message: error.message };
    }
  },

  async updateAppointment(id, updates) {
    return mapAppointment(await requestApi(`/appointments/${id}`, {
      method: "PUT",
      ...jsonBody(updates),
    }));
  },

  async cancelAppointment(id) {
    return mapAppointment(await requestApi(`/appointments/${id}/cancel`, { method: "PATCH" }));
  },

  async deleteAppointment(id) {
    await requestApi(`/appointments/${id}`, { method: "DELETE" });
    return { success: true };
  },

  async getAuditLogs() {
    return (await requestApi("/audit")).map(mapAuditLog);
  },

  async getAuditLog(id) {
    return mapAuditLog(await requestApi(`/audit/${id}`));
  },

  async searchAuditLogs(query) {
    return (await requestApi(`/audit/search?query=${encodeURIComponent(query)}`)).map(mapAuditLog);
  },

  async createAuditLog(log) {
    return mapAuditLog(await requestApi("/audit", { method: "POST", ...jsonBody(log) }));
  },

  getSavedSession() {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      const session = saved ? JSON.parse(saved) : null;
      if (session?.token?.split(".").length === 3) return session;
      localStorage.removeItem(SESSION_KEY);
      return null;
    } catch {
      return null;
    }
  },

  saveSession(sessionData, remember = true) {
    if (!sessionData) {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      return;
    }
    if (remember) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
      localStorage.removeItem(SESSION_KEY);
    }
  },

  getSessionAny() {
    try {
      localStorage.removeItem(LEGACY_SESSION_KEY);
      sessionStorage.removeItem(LEGACY_SESSION_KEY);
      const saved = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      const session = saved ? JSON.parse(saved) : null;
      if (session?.token?.split(".").length === 3) return session;
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    } catch {
      return null;
    }
  },
};
