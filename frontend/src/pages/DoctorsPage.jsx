import { useEffect, useState } from "react";
import { useI18n } from "../context/I18nContext";
import { clinicApi } from "../services/clinicApi";
import { getTodayIso } from "../utils/validators";

export default function DoctorsPage({ onOpenBooking }) {
  const { lang, t } = useI18n();
  const [branchId, setBranchId] = useState("all");
  const [search, setSearch] = useState("");
  const [today] = useState(getTodayIso);
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [bookedSlotsByDoctor, setBookedSlotsByDoctor] = useState({});
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([clinicApi.getBranches(), clinicApi.getDoctors()])
      .then(async ([branchResult, doctorResult]) => {
        const slotEntries = await Promise.all(
          doctorResult.map(async (doctor) => [
            doctor.id,
            await clinicApi.getBookedSlots(doctor.id, today),
          ])
        );
        if (!active) return;
        setBranches(branchResult);
        setDoctors(doctorResult);
        setBookedSlotsByDoctor(Object.fromEntries(slotEntries));
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      });
    return () => {
      active = false;
    };
  }, [today]);

  const filtered = doctors.filter((doc) => {
    const okBranch = branchId === "all" || doc.branchId === branchId;
    const q = search.trim().toLowerCase();
    const okQuery =
      !q ||
      doc.name.toLowerCase().includes(q) ||
      doc.specialty[lang].toLowerCase().includes(q);
    return okBranch && okQuery;
  });

  return (
    <section className="page-section anim-fade-up">
      <div className="container">
        <div className="page-header">
          <span className="page-kicker">{t.doctors.kicker}</span>
          <h1 className="page-title">{t.doctors.title}</h1>
          <p className="page-subtitle">{t.doctors.subtitle}</p>
        </div>

        <div className="card" style={{ marginBottom: "24px", display: "flex", gap: "14px", flexWrap: "wrap" }}>
          <input
            type="search"
            className="input"
            style={{ flex: "2", minWidth: "240px" }}
            placeholder={t.doctors.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            style={{ flex: "1", minWidth: "210px" }}
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
          >
            <option value="all">{t.home.allBranches}</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name[lang]}</option>
            ))}
          </select>
        </div>

        {loadError && <div className="alert alert-error" role="alert">{loadError}</div>}

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: "center", color: "var(--text-secondary)" }}>
            {t.doctors.noDoctors}
          </div>
        ) : (
          <div className="grid-2">
            {filtered.map((doc) => {
              const branch = branches.find((b) => b.id === doc.branchId);
              const takenToday = bookedSlotsByDoctor[doc.id] || [];

              return (
                <article key={doc.id} className="card card-interactive" style={{ display: "grid", gap: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "12px" }}>
                    <div>
                      <h2 style={{ fontSize: "1.18rem", fontWeight: 800 }}>{doc.name}</h2>
                      <p style={{ color: "var(--accent)", fontWeight: 600, fontSize: "0.92rem" }}>
                        {doc.specialty[lang]}
                      </p>
                    </div>
                    <span className="badge badge-success">★ {doc.rating}</span>
                  </div>

                  <div style={{ display: "grid", gap: "4px", fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                    <div><strong>{t.booking.branch}:</strong> {branch?.name[lang]}</div>
                    <div><strong>{t.doctors.experience}:</strong> {doc.experience} {t.doctors.years}</div>
                    <div><strong>{t.doctors.license}:</strong> {doc.license}</div>
                    <div><strong>{t.doctors.languages}:</strong> {doc.languages.map((l) => l.toUpperCase()).join(", ")}</div>
                  </div>

                  <div>
                    <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "6px" }}>
                      {t.doctors.nextSlots} ({today})
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {doc.slots.map((slot) => {
                        const isBusy = takenToday.includes(slot);
                        return (
                          <span
                            key={slot}
                            className={`badge ${isBusy ? "badge-danger" : "badge-accent"}`}
                            style={{ opacity: isBusy ? 0.65 : 1 }}
                          >
                            {slot}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onOpenBooking({ doctorId: doc.id, branchId: doc.branchId })}
                  >
                    {t.doctors.bookDoctor}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
