import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/I18nContext";
import { clinicApi } from "../services/clinicApi";
import { compressAvatarFile, formatDate, isValidPassword, isValidPhone } from "../utils/validators";

export default function ProfilePage() {
  const { lang, t } = useI18n();
  const { user, updateCurrentUser, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    firstname: user?.firstname || "",
    lastname: user?.lastname || "",
    username: user?.username || "",
    phone: user?.phone || "",
    birthday: user?.birthday || "",
    gender: user?.gender || "male",
    address: user?.address || "",
  });

  const [passForm, setPassForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [appointments, setAppointments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      clinicApi.getAppointments({ userId: user?._id }),
      clinicApi.getBranches(),
      clinicApi.getDoctors(),
    ])
      .then(([appointmentResult, branchResult, doctorResult]) => {
        if (!active) return;
        setAppointments(appointmentResult);
        setBranches(branchResult);
        setDoctors(doctorResult);
      })
      .catch((error) => {
        if (active) setProfileErr(error.message);
      });
    return () => {
      active = false;
    };
  }, [user?._id]);

  if (!user) return null;

  const initials = `${(user.firstname || user.username || "U")[0]}${(user.lastname || "")[0] || ""}`.toUpperCase();

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileErr("");
    setProfileMsg("");
    try {
      const dataUrl = await compressAvatarFile(file);
      const res = await updateCurrentUser({ avatar: dataUrl });
      if (res.success) setProfileMsg(t.profile.savedMsg);
      else {
        setProfileMsg("");
        setProfileErr(res.message);
      }
    } catch (err) {
      setProfileMsg("");
      setProfileErr(err.message);
    } finally {
      e.target.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    setProfileErr("");
    setProfileMsg("");
    const res = await updateCurrentUser({ avatar: "" });
    if (res.success) setProfileMsg(t.profile.savedMsg);
    else {
      setProfileMsg("");
      setProfileErr(res.message);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileErr("");
    setProfileMsg("");
    if (form.phone && !isValidPhone(form.phone)) {
      setProfileErr("Phone format: +998XXXXXXXXX");
      return;
    }
    const res = await updateCurrentUser(form);
    if (!res.success) {
      setProfileMsg("");
      setProfileErr(res.message);
    }
    else setProfileMsg(t.profile.savedMsg);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassErr("");
    setPassMsg("");
    if (!isValidPassword(passForm.newPassword)) {
      setPassErr(t.auth.passwordRule);
      return;
    }
    if (passForm.newPassword !== passForm.confirmNewPassword) {
      setPassErr("Passwords do not match.");
      return;
    }
    const res = await updateCurrentUser({
      currentPassword: passForm.currentPassword,
      password: passForm.newPassword,
    });
    if (!res.success) {
      setPassMsg("");
      setPassErr(res.message);
      return;
    }
    setPassMsg(t.profile.passwordChanged);
    setPassForm({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
  };

  const handleCancelAppointment = async (id) => {
    setProfileErr("");
    const result = await clinicApi.updateAppointmentStatus(id, "cancelled", user.username);
    if (!result.success) {
      setProfileMsg("");
      setProfileErr(result.message);
      return;
    }
    setProfileMsg("");
    setAppointments(result.appointments.filter((a) => String(a.userId) === String(user._id)));
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <section className="page-section anim-fade-up">
      <div className="container">
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", flexWrap: "wrap" }}>
          <div>
            <span className="page-kicker">{t.roles[user.role]}</span>
            <h1 className="page-title">{t.profile.title}</h1>
            <p className="page-subtitle">{t.profile.subtitle}</p>
          </div>
          <button type="button" className="btn btn-danger btn-sm" onClick={handleSignOut}>
            {t.nav.logout}
          </button>
        </div>

        <div className="grid-2" style={{ alignItems: "start" }}>
          <div style={{ display: "grid", gap: "20px" }}>
            <div className="card" style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
              <div
                style={{
                  width: "84px",
                  height: "84px",
                  borderRadius: "var(--radius-full)",
                  backgroundColor: "var(--accent)",
                  color: "var(--on-accent)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "1.6rem",
                  fontWeight: 800,
                  overflow: "hidden",
                  flexShrink: 0,
                  border: "2px solid var(--border)",
                }}
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.username} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  initials
                )}
              </div>

              <div style={{ flex: "1", minWidth: "200px" }}>
                <h2 style={{ fontSize: "1.08rem", fontWeight: 800 }}>{t.profile.avatarTitle}</h2>
                <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", margin: "4px 0 10px" }}>
                  {t.profile.avatarHint}
                </p>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    style={{ display: "none" }}
                    onChange={handleAvatarUpload}
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => fileInputRef.current?.click()}>
                    {t.profile.uploadAvatar}
                  </button>
                  {user.avatar && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={handleRemoveAvatar}>
                      {t.profile.removeAvatar}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="card form-grid">
              <h2 style={{ fontSize: "1.12rem", fontWeight: 800 }}>{t.profile.personalTitle}</h2>
              {profileErr && <div className="alert alert-error">{profileErr}</div>}
              {profileMsg && <div className="alert alert-success">{profileMsg}</div>}

              <div className="form-grid-2">
                <label className="field">
                  <span className="field-label">{t.auth.firstname}</span>
                  <input
                    type="text"
                    className="input"
                    value={form.firstname}
                    onChange={(e) => setForm({ ...form, firstname: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span className="field-label">{t.auth.lastname}</span>
                  <input
                    type="text"
                    className="input"
                    value={form.lastname}
                    onChange={(e) => setForm({ ...form, lastname: e.target.value })}
                  />
                </label>
              </div>

              <div className="form-grid-2">
                <label className="field">
                  <span className="field-label">{t.auth.username}</span>
                  <input
                    type="text"
                    className="input"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                  />
                </label>
                <label className="field">
                  <span className="field-label">{t.auth.phone}</span>
                  <input
                    type="tel"
                    className="input"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </label>
              </div>

              <div className="form-grid-2">
                <label className="field">
                  <span className="field-label">{t.auth.birthday}</span>
                  <input
                    type="date"
                    className="input"
                    value={form.birthday}
                    onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span className="field-label">{t.auth.gender}</span>
                  <select
                    className="select"
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  >
                    <option value="male">{t.auth.male}</option>
                    <option value="female">{t.auth.female}</option>
                  </select>
                </label>
              </div>

              <label className="field">
                <span className="field-label">{t.auth.address}</span>
                <input
                  type="text"
                  className="input"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </label>

              <button type="submit" className="btn btn-primary">
                {t.profile.saveProfile}
              </button>
            </form>
          </div>

          <div style={{ display: "grid", gap: "20px" }}>
            <form onSubmit={handleChangePassword} className="card form-grid">
              <h2 style={{ fontSize: "1.12rem", fontWeight: 800 }}>{t.profile.securityTitle}</h2>
              {passErr && <div className="alert alert-error">{passErr}</div>}
              {passMsg && <div className="alert alert-success">{passMsg}</div>}

              <label className="field">
                <span className="field-label">{t.profile.currentPassword}</span>
                <input
                  type="password"
                  className="input"
                  value={passForm.currentPassword}
                  onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span className="field-label">{t.profile.newPassword}</span>
                <input
                  type="password"
                  className="input"
                  value={passForm.newPassword}
                  onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                  required
                />
                <span className="field-hint">{t.auth.passwordRule}</span>
              </label>
              <label className="field">
                <span className="field-label">{t.profile.confirmNewPassword}</span>
                <input
                  type="password"
                  className="input"
                  value={passForm.confirmNewPassword}
                  onChange={(e) => setPassForm({ ...passForm, confirmNewPassword: e.target.value })}
                  required
                />
              </label>

              <button type="submit" className="btn btn-outline">
                {t.profile.changePasswordBtn}
              </button>
            </form>

            <div className="card">
              <h2 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: "12px" }}>
                {t.profile.appointmentsTitle}
              </h2>
              {appointments.length === 0 ? (
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>{t.profile.noAppointments}</p>
              ) : (
                <div style={{ display: "grid", gap: "10px" }}>
                  {appointments.map((apt) => {
                    const branch = branches.find((b) => b.id === apt.branchId);
                    const doctor = doctors.find((d) => d.id === apt.doctorId);
                    return (
                      <div
                        key={apt.id}
                        style={{
                          padding: "12px",
                          borderRadius: "var(--radius-sm)",
                          backgroundColor: "var(--bg-muted)",
                          border: "1px solid var(--border-subtle)",
                          display: "grid",
                          gap: "6px",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                          <strong>{doctor?.name || apt.doctorId}</strong>
                          <span className={`badge ${apt.status === "cancelled" ? "badge-danger" : "badge-accent"}`}>
                            {t.profile.statuses[apt.status] || apt.status}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                          {branch?.name[lang]} • {formatDate(apt.date, lang)} • {apt.slot}
                          {apt.toothNumber ? ` • FDI #${apt.toothNumber}` : ""}
                        </div>
                        {apt.status !== "cancelled" && apt.status !== "completed" && (
                          <div>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => handleCancelAppointment(apt.id)}
                            >
                              {t.profile.cancelAppointment}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
