import { useEffect, useState } from "react";
import { BRANCHES, INITIAL_DOCTORS, LOWER_TEETH, UPPER_TEETH } from "../../data/clinicData";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/I18nContext";
import { clinicApi } from "../../services/clinicApi";
import { formatPrice, getTodayIso, isValidPhone } from "../../utils/validators";

const ALL_TEETH = [...UPPER_TEETH, ...LOWER_TEETH];

export default function BookingModal({ onClose, initialContext }) {
  const { lang, t } = useI18n();
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [servicesError, setServicesError] = useState("");
  const [today] = useState(getTodayIso);

  const [step, setStep] = useState(1);
  const [branchId, setBranchId] = useState(initialContext?.branchId || BRANCHES[0].id);
  const [serviceId, setServiceId] = useState(initialContext?.serviceId || "");
  const [toothNumber, setToothNumber] = useState(
    initialContext?.toothNumber ? String(initialContext.toothNumber) : ""
  );
  const [doctorId, setDoctorId] = useState(initialContext?.doctorId || INITIAL_DOCTORS[0].id);
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState("");
  const [patientName, setPatientName] = useState(
    () => (user ? `${user.firstname || ""} ${user.lastname || ""}`.trim() || user.username : "")
  );
  const [patientPhone, setPatientPhone] = useState(() => user?.phone || "+998");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    clinicApi.getServices()
      .then((result) => {
        if (!active) return;
        setServices(result);
        setServiceId((current) => current || initialContext?.serviceId || result[0]?.id || "");
      })
      .catch((error) => {
        if (active) setServicesError(error.message);
      });
    return () => {
      active = false;
    };
  }, [initialContext?.serviceId]);

  const branchDoctors = INITIAL_DOCTORS.filter((d) => d.branchId === branchId);
  const activeDoctor = INITIAL_DOCTORS.find((d) => d.id === doctorId) || branchDoctors[0] || INITIAL_DOCTORS[0];
  const bookedSlots = clinicApi
    .getAppointments()
    .filter((a) => a.status !== "cancelled" && a.doctorId === activeDoctor.id && a.date === date)
    .map((a) => a.slot);

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError("");
    if (!patientName.trim() || !isValidPhone(patientPhone) || !slot) {
      setError(t.booking.requiredError);
      return;
    }

    const res = await clinicApi.createAppointment({
      userId: user?._id || "guest",
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      branchId,
      serviceId,
      doctorId: activeDoctor.id,
      toothNumber: toothNumber ? Number(toothNumber) : null,
      date,
      slot,
      notes: notes.trim(),
    });

    setError("");
    if (!res.success) {
      setError(res.status === 409 ? t.booking.conflictError : res.message);
      return;
    }
    setCreated(res.appointment);
  };

  return (
    <div className="modal-backdrop anim-fade-in" role="dialog" aria-modal="true" aria-labelledby="booking-title">
      <div className="modal-panel anim-scale-in">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 id="booking-title" style={{ fontSize: "1.2rem", fontWeight: 800 }}>
            {t.booking.title}
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        {created ? (
          <div style={{ display: "grid", gap: "14px" }}>
            <div className="alert alert-success">
              <strong>{t.booking.successTitle}</strong>
              <p style={{ marginTop: "4px" }}>{t.booking.successDesc}</p>
            </div>
            <div className="card" style={{ backgroundColor: "var(--bg-muted)" }}>
              <div><strong>ID:</strong> {created.id}</div>
              <div><strong>{t.booking.doctor}:</strong> {activeDoctor.name}</div>
              <div><strong>{t.booking.date}:</strong> {created.date} — {created.slot}</div>
              {created.toothNumber && <div><strong>{t.services.selectedTooth}:</strong> #{created.toothNumber}</div>}
            </div>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              {t.booking.close}
            </button>
          </div>
        ) : (
          <form onSubmit={handleConfirm} style={{ display: "grid", gap: "14px" }}>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {[1, 2, 3].map((num) => (
                <span key={num} className={`badge ${step === num ? "badge-accent" : ""}`} style={{ backgroundColor: step === num ? undefined : "var(--bg-muted)" }}>
                  {t.booking[`step${num}`]}
                </span>
              ))}
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {step === 1 && (
              <div className="form-grid">
                {servicesError && <div className="alert alert-error" role="alert">{servicesError}</div>}
                <label className="field">
                  <span className="field-label">{t.booking.branch}</span>
                  <select
                    className="select"
                    value={branchId}
                    onChange={(e) => {
                      const nextBranch = e.target.value;
                      setBranchId(nextBranch);
                      const firstDoc = INITIAL_DOCTORS.find((d) => d.branchId === nextBranch);
                      if (firstDoc) setDoctorId(firstDoc.id);
                    }}
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.id}>{b.name[lang]}</option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">{t.booking.service}</span>
                  <select className="select" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title[lang]} ({formatPrice(s.price, lang)} {t.services.currency})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">{t.booking.toothOptional}</span>
                  <select className="select" value={toothNumber} onChange={(e) => setToothNumber(e.target.value)}>
                    <option value="">{t.booking.noSpecificTooth}</option>
                    {ALL_TEETH.map((num) => (
                      <option key={num} value={num}>FDI #{num}</option>
                    ))}
                  </select>
                </label>

                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "6px" }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!serviceId || Boolean(servicesError)}
                    onClick={() => setStep(2)}
                  >
                    {t.booking.next}
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="form-grid">
                <label className="field">
                  <span className="field-label">{t.booking.doctor}</span>
                  <select
                    className="select"
                    value={activeDoctor.id}
                    onChange={(e) => {
                      setDoctorId(e.target.value);
                      setSlot("");
                    }}
                  >
                    {(branchDoctors.length ? branchDoctors : INITIAL_DOCTORS).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} — {d.specialty[lang]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">{t.booking.date}</span>
                  <input
                    type="date"
                    className="input"
                    min={today}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setSlot("");
                    }}
                  />
                </label>

                <div className="field">
                  <span className="field-label">{t.booking.slot}</span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {activeDoctor.slots.map((s) => {
                      const isTaken = bookedSlots.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={isTaken}
                          className={`btn btn-sm ${slot === s ? "btn-primary" : "btn-outline"}`}
                          onClick={() => setSlot(s)}
                        >
                          {s} {isTaken ? `(${t.booking.slotBooked})` : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
                  <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
                    {t.booking.back}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!slot}
                    onClick={() => setStep(3)}
                  >
                    {t.booking.next}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="form-grid">
                <label className="field">
                  <span className="field-label">{t.booking.patientName} *</span>
                  <input
                    type="text"
                    className="input"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    required
                  />
                </label>

                <label className="field">
                  <span className="field-label">{t.booking.patientPhone} *</span>
                  <input
                    type="tel"
                    className="input"
                    placeholder="+998901234567"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    required
                  />
                  <span className="field-hint">+998XXXXXXXXX</span>
                </label>

                <label className="field">
                  <span className="field-label">{t.booking.notes}</span>
                  <textarea
                    rows={3}
                    className="textarea"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px" }}>
                  <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>
                    {t.booking.back}
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {t.booking.confirm}
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
