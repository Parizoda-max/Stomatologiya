import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/I18nContext";
import { clinicApi } from "../services/clinicApi";
import { getPasswordStrength, isValidPassword, isValidPhone, isValidUsername } from "../utils/validators";

export default function LoginPage({ initialTab = "login" }) {
  const { t } = useI18n();
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    setTab(initialTab);
    setError("");
    setInfo("");
  }

  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const [regForm, setRegForm] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    firstname: "",
    lastname: "",
    phone: "+998",
    birthday: "",
    gender: "male",
    address: "",
  });

  const [resetForm, setResetForm] = useState({
    username: "",
  });

  const strength = getPasswordStrength(tab === "register" ? regForm.password : "");
  const strengthColors = ["var(--danger)", "var(--warning)", "var(--accent)", "var(--success)"];

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login({ username: loginUser, password: loginPass }, remember);
    if (!res.success) {
      setError(res.message);
      return;
    }
    navigate(res.user.role === "super_admin" ? "/super-admin" : "/profile");
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isValidUsername(regForm.username)) {
      setError("Username must be 3–30 characters.");
      return;
    }
    if (!isValidPassword(regForm.password)) {
      setError(t.auth.passwordRule);
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!isValidPhone(regForm.phone)) {
      setError("Phone format: +998XXXXXXXXX");
      return;
    }

    const res = await register(regForm);
    if (!res.success) {
      setInfo("");
      setError(res.message);
      return;
    }
    navigate("/profile");
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!isValidUsername(resetForm.username)) {
      setError("Enter valid username.");
      return;
    }

    const res = await clinicApi.resetPasswordDemo();
    if (!res.success) {
      setInfo("");
      setError(res.message);
      return;
    }
    setInfo(res.message);
    setTab("login");
  };

  return (
    <section className="page-section anim-fade-up">
      <div className="container">
        <div style={{ maxWidth: "620px", margin: "0 auto" }}>
          <div className="card" style={{ padding: "26px" }}>
            <h1 style={{ fontSize: "1.55rem", fontWeight: 800, marginBottom: "6px" }}>{t.auth.title}</h1>
            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "18px" }}>
              {t.auth.subtitle}
            </p>

            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "18px" }}>
              {[
                { key: "login", label: t.auth.tabLogin },
                { key: "register", label: t.auth.tabRegister },
                { key: "reset", label: t.auth.tabReset },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`btn btn-sm ${tab === item.key ? "btn-primary" : "btn-outline"}`}
                  onClick={() => {
                    setTab(item.key);
                    setError("");
                    setInfo("");
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {error && <div className="alert alert-error" style={{ marginBottom: "14px" }}>{error}</div>}
            {info && <div className="alert alert-success" style={{ marginBottom: "14px" }}>{info}</div>}

            {tab === "login" && (
              <form onSubmit={handleLoginSubmit} className="form-grid">
                <label className="field">
                  <span className="field-label">{t.auth.username}</span>
                  <input
                    type="text"
                    className="input"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    placeholder={t.auth.username}
                    required
                  />
                </label>

                <label className="field">
                  <span className="field-label">{t.auth.password}</span>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type={showPass ? "text" : "password"}
                      className="input"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setShowPass((p) => !p)}
                    >
                      {showPass ? "Hide" : "Show"}
                    </button>
                  </div>
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.88rem" }}>
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  <span>{t.auth.rememberMe}</span>
                </label>

                <button type="submit" className="btn btn-primary btn-lg">
                  {t.auth.loginBtn}
                </button>
              </form>
            )}

            {tab === "register" && (
              <form onSubmit={handleRegisterSubmit} className="form-grid">
                <div className="form-grid-2">
                  <label className="field">
                    <span className="field-label">{t.auth.firstname} *</span>
                    <input
                      type="text"
                      className="input"
                      value={regForm.firstname}
                      onChange={(e) => setRegForm({ ...regForm, firstname: e.target.value })}
                      required
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">{t.auth.lastname} *</span>
                    <input
                      type="text"
                      className="input"
                      value={regForm.lastname}
                      onChange={(e) => setRegForm({ ...regForm, lastname: e.target.value })}
                      required
                    />
                  </label>
                </div>

                <div className="form-grid-2">
                  <label className="field">
                    <span className="field-label">{t.auth.username} *</span>
                    <input
                      type="text"
                      className="input"
                      value={regForm.username}
                      onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                      required
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">{t.auth.phone} *</span>
                    <input
                      type="tel"
                      className="input"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      placeholder="+998901234567"
                      required
                    />
                  </label>
                </div>

                <div className="form-grid-2">
                  <label className="field">
                    <span className="field-label">{t.auth.birthday}</span>
                    <input
                      type="date"
                      className="input"
                      value={regForm.birthday}
                      onChange={(e) => setRegForm({ ...regForm, birthday: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">{t.auth.gender}</span>
                    <select
                      className="select"
                      value={regForm.gender}
                      onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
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
                    value={regForm.address}
                    onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                  />
                </label>

                <div className="form-grid-2">
                  <label className="field">
                    <span className="field-label">{t.auth.password} *</span>
                    <input
                      type={showPass ? "text" : "password"}
                      className="input"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      required
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">{t.auth.confirmPassword} *</span>
                    <input
                      type={showPass ? "text" : "password"}
                      className="input"
                      value={regForm.confirmPassword}
                      onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                      required
                    />
                  </label>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", marginBottom: "5px" }}>
                    <span>{t.auth.strengthLabel}</span>
                    <strong style={{ color: strengthColors[strength] }}>{t.auth.strengthLevels[strength]}</strong>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "4px", height: "6px" }}>
                    {[0, 1, 2, 3].map((idx) => (
                      <span
                        key={idx}
                        style={{
                          borderRadius: "4px",
                          backgroundColor: idx <= strength && regForm.password ? strengthColors[strength] : "var(--bg-subtle)",
                        }}
                      />
                    ))}
                  </div>
                  <span className="field-hint">{t.auth.passwordRule}</span>
                </div>

                <button type="submit" className="btn btn-primary btn-lg">
                  {t.auth.registerBtn}
                </button>
              </form>
            )}

            {tab === "reset" && (
              <form onSubmit={handleResetSubmit} className="form-grid">
                <label className="field">
                  <span className="field-label">{t.auth.username}</span>
                  <input
                    type="text"
                    className="input"
                    value={resetForm.username}
                    onChange={(e) => setResetForm({ ...resetForm, username: e.target.value })}
                    required
                  />
                </label>

                <button type="submit" className="btn btn-primary">
                  {t.auth.resetBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
