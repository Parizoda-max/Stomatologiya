import { useEffect, useState } from "react";
import { FAQ_ITEMS } from "../data/clinicData";
import { useI18n } from "../context/I18nContext";
import { clinicApi } from "../services/clinicApi";

export default function ClinicPage({ onOpenBooking, onOpenSos }) {
  const { lang, t } = useI18n();
  const [openFaq, setOpenFaq] = useState(0);
  const [branches, setBranches] = useState([]);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    clinicApi.getBranches()
      .then((result) => {
        if (active) setBranches(result);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="page-section anim-fade-up">
      <div className="container">
        <div className="page-header">
          <span className="page-kicker">{t.clinic.kicker}</span>
          <h1 className="page-title">{t.clinic.title}</h1>
          <p className="page-subtitle">{t.clinic.subtitle}</p>
        </div>

        {loadError && <div className="alert alert-error" role="alert">{loadError}</div>}
        <div className="grid-2" style={{ marginBottom: "34px" }}>
          {branches.map((b) => (
            <article key={b.id} className="card card-interactive" style={{ display: "grid", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <h2 style={{ fontSize: "1.12rem", fontWeight: 800 }}>{b.name[lang]}</h2>
                {b.is247 && <span className="badge badge-danger">24/7 SOS</span>}
              </div>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>{b.address[lang]}</p>
              <div style={{ fontSize: "0.86rem" }}>
                <strong>{t.clinic.hours}:</strong> {b.hours}
              </div>
              <div style={{ fontSize: "0.86rem" }}>
                <strong>{t.clinic.phone}:</strong>{" "}
                {b.phone ? (
                  <a href={`tel:${String(b.phone).replace(/\s+/g, "")}`} style={{ color: "var(--accent)", fontWeight: 700 }}>
                    {b.phone}
                  </a>
                ) : "—"}
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "6px" }}>
                  {t.clinic.equipment}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {b.equipment.map((eq) => (
                    <span key={eq} className="badge badge-medical">{eq}</span>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", paddingTop: "6px" }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenBooking({ branchId: b.id })}>
                  {t.nav.bookNow}
                </button>
                {b.is247 && (
                  <button type="button" className="btn btn-danger btn-sm" onClick={onOpenSos}>
                    {t.nav.sos}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="card" style={{ marginBottom: "34px", backgroundColor: "var(--bg-muted)" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "14px" }}>{t.clinic.sterileTitle}</h2>
          <div className="grid-4">
            {t.clinic.sterileSteps.map((step) => (
              <div key={step} className="card" style={{ padding: "14px" }}>
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{step}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: "28px" }}>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800, marginBottom: "14px" }}>{t.clinic.faqTitle}</h2>
          <div style={{ display: "grid", gap: "10px" }}>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q.en} className="card" style={{ padding: "0" }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    style={{
                      width: "100%",
                      padding: "16px 20px",
                      border: "none",
                      background: "transparent",
                      textAlign: "left",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontWeight: 700,
                      fontSize: "0.98rem",
                    }}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q[lang]}</span>
                    <span style={{ color: "var(--accent)", fontSize: "1.1rem" }}>{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div style={{ padding: "0 20px 16px", color: "var(--text-secondary)", fontSize: "0.92rem" }}>
                      {item.a[lang]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="alert alert-info">
          <strong>{t.clinic.disclaimerTitle}:</strong> {t.clinic.disclaimerText}
        </div>
      </div>
    </section>
  );
}
