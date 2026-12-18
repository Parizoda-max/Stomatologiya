import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../context/I18nContext";
import { clinicApi } from "../services/clinicApi";
import { formatPrice } from "../utils/validators";

export default function HomePage({ onOpenBooking, onOpenSos }) {
  const { lang, t } = useI18n();
  const [activeBranch, setActiveBranch] = useState("all");
  const [services, setServices] = useState([]);
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [servicesError, setServicesError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([clinicApi.getServices(), clinicApi.getBranches(), clinicApi.getDoctors()])
      .then(([serviceResult, branchResult, doctorResult]) => {
        if (!active) return;
        setServices(serviceResult);
        setBranches(branchResult);
        setDoctors(doctorResult);
      })
      .catch((error) => {
        if (active) setServicesError(error.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredServices =
    activeBranch === "all"
      ? services.slice(0, 3)
      : services.filter((s) => s.branches.includes(activeBranch)).slice(0, 3);

  const filteredDoctors =
    activeBranch === "all"
      ? doctors.slice(0, 3)
      : doctors.filter((d) => d.branchId === activeBranch).slice(0, 3);

  return (
    <div className="anim-fade-up">
      <section
        style={{
          backgroundColor: "var(--bg-surface)",
          borderBottom: "1px solid var(--border-subtle)",
          padding: "48px 0",
        }}
      >
        <div className="container grid-2" style={{ alignItems: "center" }}>
          <div>
            <span className="page-kicker">{t.home.kicker}</span>
            <h1
              style={{
                fontSize: "clamp(1.85rem, 3.4vw, 2.7rem)",
                fontWeight: 800,
                lineHeight: 1.15,
                marginBottom: "14px",
              }}
            >
              {t.home.heroTitle}
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "1.02rem", marginBottom: "22px", maxWidth: "560px" }}>
              {t.home.heroDesc}
            </p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <Link to="/services" className="btn btn-primary btn-lg">
                {t.home.ctaBook}
              </Link>
              <Link to="/doctors" className="btn btn-outline btn-lg">
                {t.home.ctaDoctors}
              </Link>
              <button type="button" className="btn btn-danger btn-lg" onClick={onOpenSos}>
                {t.home.sosBtn}
              </button>
            </div>
          </div>

          <div
            className="card"
            style={{
              backgroundColor: "var(--bg-muted)",
              borderColor: "var(--border)",
              padding: "24px",
              display: "grid",
              gap: "16px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="badge badge-medical">{t.brand.emergency}</span>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--accent)" }}>FDI 32-MAP</span>
            </div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>{t.home.odontoPreviewTitle}</h2>
            <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}>{t.home.odontoPreviewDesc}</p>

            <div className="grid-2" style={{ gap: "10px" }}>
              <div className="card" style={{ padding: "12px" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--accent)" }}>{branches.length}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{t.home.stats.branches}</div>
              </div>
              <div className="card" style={{ padding: "12px" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--medical)" }}>134°C</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{t.home.stats.sterile}</div>
              </div>
              <div className="card" style={{ padding: "12px" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--accent)" }}>25+</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{t.home.stats.doctors}</div>
              </div>
              <div className="card" style={{ padding: "12px" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--medical)" }}>18,400+</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{t.home.stats.patients}</div>
              </div>
            </div>

            <Link to="/services" className="btn btn-medical">
              {t.home.odontoOpenBtn} →
            </Link>
          </div>
        </div>
      </section>

      <section className="page-section" style={{ paddingBottom: "10px" }}>
        <div className="container">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--text-secondary)" }}>
              {t.home.activeBranchLabel}
            </span>
            <button
              type="button"
              className={`btn btn-sm ${activeBranch === "all" ? "btn-primary" : "btn-outline"}`}
              onClick={() => setActiveBranch("all")}
            >
              {t.home.allBranches}
            </button>
            {branches.map((b) => (
              <button
                key={b.id}
                type="button"
                className={`btn btn-sm ${activeBranch === b.id ? "btn-primary" : "btn-outline"}`}
                onClick={() => setActiveBranch(b.id)}
              >
                {b.name[lang]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", gap: "12px", flexWrap: "wrap" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>{t.home.featuredServicesTitle}</h2>
            <Link to="/services" className="btn btn-outline btn-sm">
              {t.nav.services} →
            </Link>
          </div>

          <div className="grid-3">
            {servicesError && <div className="alert alert-error" role="alert">{servicesError}</div>}
            {filteredServices.map((srv) => (
              <article key={srv.id} className="card card-interactive" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}>
                <div>
                  <span className="badge badge-accent" style={{ marginBottom: "10px" }}>
                    {t.services.categories[srv.category]}
                  </span>
                  <h3 style={{ fontSize: "1.08rem", fontWeight: 700, marginBottom: "6px" }}>{srv.title[lang]}</h3>
                  <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>{srv.desc[lang]}</p>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "12px", borderTop: "1px solid var(--border-subtle)" }}>
                  <div>
                    <div style={{ fontWeight: 800, color: "var(--accent)" }}>
                      {t.services.priceFrom} {formatPrice(srv.price, lang)} {t.services.currency}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {srv.durationMin} {t.services.minutes} • {srv.warranty[lang]}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onOpenBooking({ serviceId: srv.id, branchId: activeBranch !== "all" ? activeBranch : srv.branches[0] })}
                  >
                    {t.nav.bookNow}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section" style={{ paddingTop: "10px" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", gap: "12px", flexWrap: "wrap" }}>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>{t.home.featuredDoctorsTitle}</h2>
            <Link to="/doctors" className="btn btn-outline btn-sm">
              {t.nav.doctors} →
            </Link>
          </div>
          <div className="grid-3">
            {filteredDoctors.map((doc) => {
              const branch = branches.find((b) => b.id === doc.branchId);
              return (
                <article key={doc.id} className="card card-interactive" style={{ display: "grid", gap: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "8px" }}>
                    <div>
                      <h3 style={{ fontSize: "1.08rem", fontWeight: 800 }}>{doc.name}</h3>
                      <p style={{ fontSize: "0.86rem", color: "var(--accent)", fontWeight: 600 }}>{doc.specialty[lang]}</p>
                    </div>
                    <span className="badge badge-success">★ {doc.rating}</span>
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    {branch?.name[lang]} • {doc.experience} {t.doctors.years}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                    {t.doctors.license}: {doc.license}
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onOpenBooking({ doctorId: doc.id, branchId: doc.branchId })}
                  >
                    {t.doctors.bookDoctor}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-section" style={{ paddingTop: "10px" }}>
        <div className="container">
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "18px" }}>{t.home.trustTitle}</h2>
          <div className="grid-3" style={{ marginBottom: "40px" }}>
            {t.home.trustItems.map((item) => (
              <div key={item.title} className="card" style={{ backgroundColor: "var(--bg-surface)" }}>
                <span className="badge badge-medical" style={{ marginBottom: "10px" }}>SmileNetwork Standard</span>
                <h3 style={{ fontSize: "1.04rem", fontWeight: 700, marginBottom: "6px" }}>{item.title}</h3>
                <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>{item.desc}</p>
              </div>
            ))}
          </div>

          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "18px" }}>{t.home.reviewsTitle}</h2>
          <div className="grid-3">
            {t.home.reviews.map((rev) => (
              <div key={rev.author} className="card">
                <p style={{ fontSize: "0.92rem", color: "var(--text-primary)", marginBottom: "12px" }}>
                  “{rev.text}”
                </p>
                <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{rev.author}</div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{rev.branch}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
