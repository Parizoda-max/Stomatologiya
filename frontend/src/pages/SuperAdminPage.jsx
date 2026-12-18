import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/I18nContext";
import { clinicApi } from "../services/clinicApi";
import { formatPrice, isValidPassword, isValidUsername } from "../utils/validators";

export default function SuperAdminPage() {
  const { lang, t } = useI18n();
  const { user: activeUser } = useAuth();

  const [tab, setTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [services, setServices] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [notice, setNotice] = useState("");

  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    firstname: "",
    lastname: "",
    phone: "+998901234567",
    role: "patient",
  });

  const [newService, setNewService] = useState({
    titleUz: "",
    titleRu: "",
    titleEn: "",
    category: "therapy",
    price: 350000,
    durationMin: 40,
  });

  const reloadAdminData = async (query = userSearch) => {
    try {
      const [userResult, appointmentResult, branchResult, doctorResult, serviceResult, auditResult] =
        await Promise.all([
          query ? clinicApi.searchUser(query) : clinicApi.getUsers(),
          clinicApi.getAppointments(),
          clinicApi.getBranches(),
          clinicApi.getDoctors(),
          clinicApi.getServices(),
          clinicApi.getAuditLogs(),
        ]);
      if (userResult.success) setUsers(userResult.innerData);
      setAppointments(appointmentResult);
      setBranches(branchResult);
      setDoctors(doctorResult);
      setServices(serviceResult);
      setAuditLogs(auditResult);
      setNotice("");
    } catch (error) {
      setNotice(error.message);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      clinicApi.getUsers(),
      clinicApi.getAppointments(),
      clinicApi.getBranches(),
      clinicApi.getDoctors(),
      clinicApi.getServices(),
      clinicApi.getAuditLogs(),
    ])
      .then(([userResult, appointmentResult, branchResult, doctorResult, serviceResult, auditResult]) => {
        if (!active) return;
        setUsers(userResult.innerData);
        setAppointments(appointmentResult);
        setBranches(branchResult);
        setDoctors(doctorResult);
        setServices(serviceResult);
        setAuditLogs(auditResult);
      })
      .catch((error) => {
        if (active) setNotice(error.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSearchUsers = async (val) => {
    setUserSearch(val);
    await reloadAdminData(val);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setNotice("");
    if (!isValidUsername(newUser.username) || !isValidPassword(newUser.password)) {
      setNotice(t.auth.passwordRule);
      return;
    }
    try {
      const result = await clinicApi.createUser(newUser);
      if (!result.success) {
        setNotice(result.message);
        return;
      }
      setNotice("Foydalanuvchi yaratildi");
      setNewUser({ username: "", password: "", firstname: "", lastname: "", phone: "+998901234567", role: "patient" });
      await reloadAdminData();
    } catch (error) {
      setNotice(error.message);
    }
  };

  const handleRoleChange = async (target, nextRole) => {
    if (target._id === activeUser?._id) {
      setNotice(t.admin.selfGuard);
      return;
    }
    const result = await clinicApi.updateUser(target._id, { role: nextRole }, activeUser?.username);
    if (!result.success) {
      setNotice(result.message);
      return;
    }
    setNotice("");
    await reloadAdminData();
  };

  const handleToggleBlock = async (target) => {
    if (target._id === activeUser?._id) {
      setNotice(t.admin.selfGuard);
      return;
    }
    const result = await clinicApi.updateUser(target._id, { isBlocked: !target.isBlocked }, activeUser?.username);
    if (!result.success) {
      setNotice(result.message);
      return;
    }
    setNotice("");
    await reloadAdminData();
  };

  const handleDeleteUser = async (target) => {
    if (target._id === activeUser?._id) {
      setNotice(t.admin.selfGuard);
      return;
    }
    const result = await clinicApi.deleteUserById(target._id, activeUser?._id, activeUser?.username);
    if (!result.success) {
      setNotice(result.message);
      return;
    }
    setNotice("");
    await reloadAdminData();
  };

  const handleAptStatus = async (aptId, status) => {
    const result = await clinicApi.updateAppointmentStatus(aptId, status, activeUser?.username);
    if (!result.success) {
      setNotice(result.message);
      return;
    }
    setNotice("");
    await reloadAdminData();
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!newService.titleUz.trim()) return;
    try {
      await clinicApi.saveService({
        category: newService.category,
        price: Number(newService.price) || 200000,
        durationMin: Number(newService.durationMin) || 30,
        warranty: { uz: "1 yil kafolat", ru: "Гарантия 1 год", en: "1-year warranty" },
        title: {
          uz: newService.titleUz.trim(),
          ru: newService.titleRu.trim() || newService.titleUz.trim(),
          en: newService.titleEn.trim() || newService.titleUz.trim(),
        },
        desc: {
          uz: "SmileNetwork Pro klinik protokoli asosida.",
          ru: "По клиническому протоколу SmileNetwork Pro.",
          en: "Performed under SmileNetwork Pro clinical protocol.",
        },
      });
    } catch (error) {
      setNotice(error.message);
      return;
    }
    setNotice("");
    setNewService({ titleUz: "", titleRu: "", titleEn: "", category: "therapy", price: 350000, durationMin: 40 });
    await reloadAdminData();
  };

  const handleDeleteService = async (id) => {
    try {
      await clinicApi.deleteService(id);
    } catch (error) {
      setNotice(error.message);
      return;
    }
    setNotice("");
    await reloadAdminData();
  };

  return (
    <section className="page-section anim-fade-up">
      <div className="container">
        <div className="page-header">
          <span className="badge badge-danger" style={{ marginBottom: "8px" }}>SUPER ADMIN</span>
          <h1 className="page-title">{t.admin.title}</h1>
          <p className="page-subtitle">{t.admin.subtitle}</p>
        </div>

        {/* Admin Tabs */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "22px" }}>
          {Object.entries(t.admin.tabs).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${tab === key ? "btn-primary" : "btn-outline"}`}
              onClick={() => {
                setTab(key);
                setNotice("");
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {notice && <div className="alert alert-info" style={{ marginBottom: "16px" }}>{notice}</div>}

        {tab === "overview" && (
          <div style={{ display: "grid", gap: "20px" }}>
            <div className="grid-4">
              <div className="card">
                <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{t.admin.kpi.users}</div>
                <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--accent)", marginTop: "4px" }}>{users.length}</div>
              </div>
              <div className="card">
                <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{t.admin.kpi.appointments}</div>
                <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--medical)", marginTop: "4px" }}>
                  {appointments.filter((a) => a.status !== "cancelled").length}
                </div>
              </div>
              <div className="card">
                <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{t.admin.kpi.branches}</div>
                <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--accent)", marginTop: "4px" }}>{branches.length}</div>
              </div>
              <div className="card">
                <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{t.admin.kpi.services}</div>
                <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--medical)", marginTop: "4px" }}>{services.length}</div>
              </div>
            </div>
          </div>
        )}

        {tab === "users" && (
          <div style={{ display: "grid", gap: "20px" }}>
            <form onSubmit={handleCreateUser} className="card form-grid">
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800 }}>{t.admin.addUser}</h2>
              <div className="grid-3">
                <input
                  type="text"
                  className="input"
                  placeholder={t.auth.username}
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                />
                <input
                  type="password"
                  className="input"
                  placeholder={t.auth.password}
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                />
                <select
                  className="select"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="patient">{t.roles.patient}</option>
                  <option value="doctor">{t.roles.doctor}</option>
                  <option value="admin">{t.roles.admin}</option>
                  <option value="super_admin">{t.roles.super_admin}</option>
                </select>
                <input
                  type="text"
                  className="input"
                  placeholder={t.auth.firstname}
                  value={newUser.firstname}
                  onChange={(e) => setNewUser({ ...newUser, firstname: e.target.value })}
                  required
                />
                <input
                  type="text"
                  className="input"
                  placeholder={t.auth.lastname}
                  value={newUser.lastname}
                  onChange={(e) => setNewUser({ ...newUser, lastname: e.target.value })}
                  required
                />
                <button type="submit" className="btn btn-primary">
                  {t.admin.save}
                </button>
              </div>
            </form>

            <input
              type="search"
              className="input"
              placeholder={t.admin.searchUsers}
              value={userSearch}
              onChange={(e) => handleSearchUsers(e.target.value)}
            />

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t.auth.username}</th>
                    <th>{t.auth.firstname} / {t.auth.lastname}</th>
                    <th>{t.admin.role}</th>
                    <th>{t.admin.status}</th>
                    <th>{t.admin.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = u._id === activeUser?._id;
                    return (
                      <tr key={u._id}>
                        <td><strong>{u.username}</strong></td>
                        <td>{`${u.firstname || ""} ${u.lastname || ""}`.trim() || "—"}</td>
                        <td>
                          <select
                            className="select"
                            style={{ padding: "5px 8px", minWidth: "130px" }}
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                          >
                            <option value="patient">{t.roles.patient}</option>
                            <option value="doctor">{t.roles.doctor}</option>
                            <option value="admin">{t.roles.admin}</option>
                            <option value="super_admin">{t.roles.super_admin}</option>
                          </select>
                        </td>
                        <td>
                          <span className={`badge ${u.isBlocked ? "badge-danger" : "badge-success"}`}>
                            {u.isBlocked ? t.admin.blocked : t.admin.active}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              disabled={isSelf}
                              onClick={() => handleToggleBlock(u)}
                            >
                              {u.isBlocked ? t.admin.unblock : t.admin.block}
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={isSelf}
                              onClick={() => handleDeleteUser(u)}
                            >
                              {t.admin.delete}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "appointments" && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.booking.patientName}</th>
                  <th>{t.booking.doctor}</th>
                  <th>{t.booking.date}</th>
                  <th>FDI</th>
                  <th>{t.admin.status}</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => {
                  const doc = doctors.find((d) => d.id === apt.doctorId);
                  return (
                    <tr key={apt.id}>
                      <td>
                        <strong>{apt.patientName}</strong>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{apt.patientPhone}</div>
                      </td>
                      <td>{doc?.name || apt.doctorId}</td>
                      <td>{apt.date} {apt.slot}</td>
                      <td>{apt.toothNumber ? `#${apt.toothNumber}` : "—"}</td>
                      <td>
                        <select
                          className="select"
                          style={{ padding: "5px 8px" }}
                          value={apt.status}
                          onChange={(e) => handleAptStatus(apt.id, e.target.value)}
                        >
                          <option value="pending">{t.profile.statuses.pending}</option>
                          <option value="confirmed">{t.profile.statuses.confirmed}</option>
                          <option value="completed">{t.profile.statuses.completed}</option>
                          <option value="cancelled">{t.profile.statuses.cancelled}</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === "services" && (
          <div style={{ display: "grid", gap: "20px" }}>
            <form onSubmit={handleAddService} className="card form-grid">
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800 }}>{t.admin.addService}</h2>
              <div className="grid-3">
                <input
                  type="text"
                  className="input"
                  placeholder={t.admin.serviceTitleUz}
                  value={newService.titleUz}
                  onChange={(e) => setNewService({ ...newService, titleUz: e.target.value })}
                  required
                />
                <input
                  type="text"
                  className="input"
                  placeholder={t.admin.serviceTitleRu}
                  value={newService.titleRu}
                  onChange={(e) => setNewService({ ...newService, titleRu: e.target.value })}
                />
                <input
                  type="text"
                  className="input"
                  placeholder={t.admin.serviceTitleEn}
                  value={newService.titleEn}
                  onChange={(e) => setNewService({ ...newService, titleEn: e.target.value })}
                />
                <select
                  className="select"
                  value={newService.category}
                  onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                >
                  {Object.keys(t.services.categories).map((c) => (
                    <option key={c} value={c}>{t.services.categories[c]}</option>
                  ))}
                </select>
                <input
                  type="number"
                  className="input"
                  placeholder={t.admin.price}
                  value={newService.price}
                  onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                />
                <button type="submit" className="btn btn-primary">{t.admin.save}</button>
              </div>
            </form>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t.booking.service}</th>
                    <th>{t.admin.category}</th>
                    <th>{t.admin.price}</th>
                    <th>{t.admin.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.title[lang]}</strong></td>
                      <td>{t.services.categories[s.category]}</td>
                      <td>{formatPrice(s.price, lang)} {t.services.currency}</td>
                      <td>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteService(s.id)}>
                          {t.admin.delete}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "audit" && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td><strong>{log.actor}</strong></td>
                    <td><span className="badge badge-accent">{log.action}</span></td>
                    <td>{log.target}</td>
                    <td style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
