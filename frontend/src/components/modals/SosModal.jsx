import { useEffect, useState } from "react";
import { useI18n } from "../../context/I18nContext";
import { clinicApi } from "../../services/clinicApi";
import { isValidPhone } from "../../utils/validators";

export default function SosModal({ onClose }) {
  const { lang, t } = useI18n();
  const [phone, setPhone] = useState("+998");
  const [symptom, setSymptom] = useState(0);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [branches, setBranches] = useState([]);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    clinicApi.getBranches()
      .then((result) => {
        if (active) setBranches(result);
      })
      .catch((loadErr) => {
        if (active) setLoadError(loadErr.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const dutyBranches = branches.filter((b) => b.is247);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidPhone(phone)) {
      setError("+998XXXXXXXXX");
      return;
    }
    setError("");
    setSent(true);
  };

  return (
    <div className="modal-backdrop anim-fade-in" role="dialog" aria-modal="true" aria-labelledby="sos-title">
      <div className="modal-panel anim-scale-in">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <span className="badge badge-danger">24/7 SOS</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <h2 id="sos-title" style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "6px" }}>
          {t.sos.title}
        </h2>
        <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "14px" }}>
          {t.sos.desc}
        </p>

        <div style={{ display: "grid", gap: "8px", marginBottom: "16px" }}>
          {loadError && <div className="alert alert-error" role="alert">{loadError}</div>}
          {dutyBranches.map((b) => (
            <div
              key={b.id}
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "var(--bg-muted)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{b.name[lang]}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{b.address[lang]}</div>
              </div>
              {b.phone && (
                <a href={`tel:${String(b.phone).replace(/\s+/g, "")}`} className="btn btn-danger btn-sm">
                  {b.phone}
                </a>
              )}
            </div>
          ))}
        </div>

        {sent ? (
          <div className="alert alert-success">{t.sos.sent}</div>
        ) : (
          <form onSubmit={handleSubmit} className="form-grid">
            <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>{t.sos.requestCallback}</div>
            {error && <div className="alert alert-error">{error}</div>}
            <label className="field">
              <span className="field-label">{t.sos.symptomLabel}</span>
              <select className="select" value={symptom} onChange={(e) => setSymptom(Number(e.target.value))}>
                {t.sos.symptoms.map((item, idx) => (
                  <option key={item} value={idx}>{item}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">{t.sos.phoneLabel}</span>
              <input
                type="tel"
                className="input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998901234567"
              />
            </label>
            <button type="submit" className="btn btn-danger">
              {t.sos.submitSos}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
