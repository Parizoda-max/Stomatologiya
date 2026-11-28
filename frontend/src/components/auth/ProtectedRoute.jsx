import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/I18nContext";

export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user } = useAuth();
  const { t } = useI18n();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card anim-fade-up" style={{ maxWidth: "560px", margin: "40px auto", textAlign: "center", padding: "32px" }}>
            <span className="badge badge-danger" style={{ marginBottom: "12px" }}>HTTP 403</span>
            <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: "8px" }}>
              {t.admin.forbiddenTitle}
            </h1>
            <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
              {t.admin.forbiddenDesc}
            </p>
            <Link to="/" className="btn btn-primary">
              {t.admin.goHome}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return children;
}
