import { Link } from "react-router-dom";
import { useI18n } from "../../context/I18nContext";

export default function Footer({ onOpenSos }) {
  const { t } = useI18n();

  return (
    <footer
      style={{
        marginTop: "60px",
        borderTop: "1px solid var(--border-subtle)",
        backgroundColor: "var(--bg-surface)",
        padding: "28px 0",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
        }}
      >
        <div>
          <strong style={{ fontSize: "1rem" }}>{t.brand.name}</strong>
          <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "4px" }}>
            {t.brand.tagline}
          </p>
          <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "4px" }}>
            {t.footer.note}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          <Link to="/services" style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
            {t.nav.services}
          </Link>
          <Link to="/doctors" style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
            {t.nav.doctors}
          </Link>
          <Link to="/clinic" style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
            {t.nav.clinic}
          </Link>
          <button type="button" className="btn btn-danger btn-sm" onClick={onOpenSos}>
            {t.brand.emergency}
          </button>
        </div>
      </div>

      <div
        className="container"
        style={{
          marginTop: "18px",
          paddingTop: "14px",
          borderTop: "1px solid var(--border-subtle)",
          fontSize: "0.8rem",
          color: "var(--text-muted)",
        }}
      >
        © 2026 {t.footer.rights}
      </div>
    </footer>
  );
}
