import { useEffect, useState } from "react";
import Odontogram from "../components/odontogram/Odontogram";
import { useI18n } from "../context/I18nContext";
import { clinicApi } from "../services/clinicApi";
import { formatPrice } from "../utils/validators";

export default function ServicesPage({ onOpenBooking }) {
  const { lang, t } = useI18n();
  const [selectedTooth, setSelectedTooth] = useState(16);
  const [branchFilter, setBranchFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [services, setServices] = useState([]);
  const [branches, setBranches] = useState([]);
  const [servicesError, setServicesError] = useState("");
  const [servicesLoaded, setServicesLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([clinicApi.getServices(), clinicApi.getBranches()])
      .then(([result, branchResult]) => {
        if (active) {
          setServices(result);
          setBranches(branchResult);
          setServicesLoaded(true);
        }
      })
      .catch((error) => {
        if (active) {
          setServicesError(error.message);
          setServicesLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = Object.keys(t.services.categories);

  const visibleServices = services.filter((s) => {
    const okBranch = branchFilter === "all" || s.branches.includes(branchFilter);
    const okCategory = categoryFilter === "all" || s.category === categoryFilter;
    return okBranch && okCategory;
  });

  return (
    <section className="page-section anim-fade-up">
      <div className="container">
        <div className="page-header">
          <span className="page-kicker">{t.services.kicker}</span>
          <h1 className="page-title">{t.services.title}</h1>
          <p className="page-subtitle">{t.services.subtitle}</p>
        </div>

        {servicesError && <div className="alert alert-error" role="alert">{servicesError}</div>}

        <div style={{ marginBottom: "36px" }}>
          <Odontogram
            selectedTooth={selectedTooth}
            onSelectTooth={setSelectedTooth}
            services={services}
            onBookTooth={(toothNum, srvId) =>
              onOpenBooking({
                toothNumber: toothNum,
                serviceId: srvId,
                branchId: branchFilter !== "all" ? branchFilter : branches[0]?.id,
              })
            }
          />
        </div>

        <div className="card" style={{ marginBottom: "22px", display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "end" }}>
          <label className="field" style={{ minWidth: "220px", flex: "1" }}>
            <span className="field-label">{t.services.filterBranch}</span>
            <select className="select" value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
              <option value="all">{t.home.allBranches}</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name[lang]}</option>
              ))}
            </select>
          </label>

          <label className="field" style={{ minWidth: "220px", flex: "1" }}>
            <span className="field-label">{t.services.filterCategory}</span>
            <select className="select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">{t.services.allCategories}</option>
              {categories.map((c) => (
                <option key={c} value={c}>{t.services.categories[c]}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid-2">
          {visibleServices.map((srv) => (
            <article key={srv.id} className="card card-interactive" style={{ display: "grid", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "10px" }}>
                <div>
                  <span className="badge badge-accent" style={{ marginBottom: "8px" }}>
                    {t.services.categories[srv.category]}
                  </span>
                  <h3 style={{ fontSize: "1.12rem", fontWeight: 800 }}>{srv.title[lang]}</h3>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: "1.08rem", color: "var(--accent)" }}>
                    {formatPrice(srv.price, lang)} {t.services.currency}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                    {srv.durationMin} {t.services.minutes}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>{srv.desc[lang]}</p>

              {srv.protocol?.[lang] && (
                <div style={{ backgroundColor: "var(--bg-muted)", padding: "10px 12px", borderRadius: "var(--radius-sm)" }}>
                  <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "6px" }}>
                    {t.services.protocolTitle}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {srv.protocol[lang].map((stepText, idx) => (
                      <span key={stepText} className="badge" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
                        {idx + 1}. {stepText}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "8px", borderTop: "1px solid var(--border-subtle)" }}>
                <span className="badge badge-medical">{srv.warranty[lang]}</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    onOpenBooking({
                      serviceId: srv.id,
                      toothNumber: selectedTooth,
                      branchId: branchFilter !== "all" ? branchFilter : srv.branches[0],
                    })
                  }
                >
                  {t.services.selectAndBook}
                </button>
              </div>
            </article>
          ))}
        </div>
        {servicesLoaded && !servicesError && services.length === 0 && (
          <div className="alert alert-info" style={{ marginTop: "20px" }}>Hozircha xizmatlar mavjud emas.</div>
        )}
      </div>
    </section>
  );
}
