import { LOWER_TEETH, UPPER_TEETH, getToothMeta } from "../../data/clinicData";
import { useI18n } from "../../context/I18nContext";
import { formatPrice } from "../../utils/validators";
import "./Odontogram.css";

function ToothIcon({ isUpper }) {
  return (
    <svg
      width="20"
      height="24"
      viewBox="0 0 24 28"
      fill="none"
      style={{ transform: isUpper ? "none" : "rotate(180deg)" }}
      aria-hidden="true"
    >
      <path
        d="M7 4C4.8 4 3.5 6 3.5 8.5c0 2.3 1.1 3.9 1.8 6.4.5 1.8.8 4.1 2.1 4.1 1.1 0 1.6-2.3 2.5-4.1.4-.8 1.2-1.4 2.1-1.4s1.7.6 2.1 1.4c.9 1.8 1.4 4.1 2.5 4.1 1.3 0 1.6-2.3 2.1-4.1.7-2.5 1.8-4.1 1.8-6.4C20.5 6 19.2 4 17 4c-1.8 0-3.1 1-5 1S8.8 4 7 4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Odontogram({ selectedTooth, onSelectTooth, services, onBookTooth }) {
  const { lang, t } = useI18n();
  const meta = getToothMeta(selectedTooth);
  const matchingServices = services.filter((s) => meta.serviceIds.includes(s.id));
  const recommended = matchingServices.length ? matchingServices : services.slice(0, 3);

  return (
    <div className="odonto-shell">
      <div className="odonto-board">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "14px" }}>
          <div>
            <h2 style={{ fontSize: "1.15rem", fontWeight: 800 }}>{t.services.odontoTitle}</h2>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{t.services.odontoHint}</p>
          </div>
          <span className="badge badge-accent">FDI #{selectedTooth}</span>
        </div>

        <div className="odonto-jaw-label">{t.services.upperJaw}</div>
        <div className="odonto-row">
          {UPPER_TEETH.map((num) => (
            <button
              key={num}
              type="button"
              className={`tooth-btn ${selectedTooth === num ? "selected" : ""}`}
              onClick={() => onSelectTooth(num)}
              aria-pressed={selectedTooth === num}
              aria-label={`Tooth ${num}`}
            >
              <ToothIcon isUpper />
              <span className="tooth-num">{num}</span>
            </button>
          ))}
        </div>

        <div className="odonto-divider" />

        <div className="odonto-jaw-label">{t.services.lowerJaw}</div>
        <div className="odonto-row">
          {LOWER_TEETH.map((num) => (
            <button
              key={num}
              type="button"
              className={`tooth-btn ${selectedTooth === num ? "selected" : ""}`}
              onClick={() => onSelectTooth(num)}
              aria-pressed={selectedTooth === num}
              aria-label={`Tooth ${num}`}
            >
              <span className="tooth-num">{num}</span>
              <ToothIcon isUpper={false} />
            </button>
          ))}
        </div>
      </div>

      <aside className="odonto-inspector anim-fade-in" key={selectedTooth}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <div>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
              {t.services.selectedTooth}
            </span>
            <h3 style={{ fontSize: "1.35rem", fontWeight: 800 }}>#{selectedTooth}</h3>
          </div>
          <span className="badge badge-medical">{t.services.toothGroups[meta.group]}</span>
        </div>

        <div style={{ marginBottom: "14px" }}>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "6px" }}>
            {t.services.commonIssues}
          </div>
          <ul style={{ paddingLeft: "18px", fontSize: "0.88rem", color: "var(--text-primary)", display: "grid", gap: "4px" }}>
            {meta.issues[lang].map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>

        <div style={{ marginBottom: "16px" }}>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "8px" }}>
            {t.services.recommendedProcs}
          </div>
          <div style={{ display: "grid", gap: "8px" }}>
            {recommended.map((srv) => (
              <div
                key={srv.id}
                style={{
                  padding: "10px 12px",
                  borderRadius: "var(--radius-sm)",
                  backgroundColor: "var(--bg-muted)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{srv.title[lang]}</div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                  <span>{formatPrice(srv.price, lang)} {t.services.currency}</span>
                  <span>{srv.durationMin} {t.services.minutes}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: "100%" }}
          onClick={() => onBookTooth(selectedTooth, recommended[0]?.id)}
        >
          {t.services.bookWithTooth} (#{selectedTooth})
        </button>
      </aside>
    </div>
  );
}
