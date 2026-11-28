import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/I18nContext";
import { useTheme } from "../../context/ThemeContext";
import "./Navbar.css";

export default function Navbar({ onOpenSos, onOpenBooking }) {
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const initials = user
    ? `${(user.firstname || user.username || "U")[0]}${(user.lastname || "")[0] || ""}`.toUpperCase()
    : "";

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="sn-nav-wrap">
      <div className="container sn-nav">
        <Link to="/" className="sn-logo" onClick={() => setMenuOpen(false)}>
          <span className="sn-logo-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M7 4C4.5 4 3 6.2 3 9c0 2.6 1.2 4.3 2 7 .5 1.8.8 4 2.2 4 1.3 0 1.8-2.6 2.8-4.5.4-.8 1.2-1.5 2-1.5s1.6.7 2 1.5c1 1.9 1.5 4.5 2.8 4.5 1.4 0 1.7-2.2 2.2-4 .8-2.7 2-4.4 2-7 0-2.8-1.5-5-4-5-1.9 0-3.2 1.1-5 1.1S8.9 4 7 4Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>{t.brand.name}</span>
        </Link>

        <nav className="sn-nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `sn-nav-link ${isActive ? "active" : ""}`}>
            {t.nav.home}
          </NavLink>
          <NavLink to="/services" className={({ isActive }) => `sn-nav-link ${isActive ? "active" : ""}`}>
            {t.nav.services}
          </NavLink>
          <NavLink to="/doctors" className={({ isActive }) => `sn-nav-link ${isActive ? "active" : ""}`}>
            {t.nav.doctors}
          </NavLink>
          <NavLink to="/clinic" className={({ isActive }) => `sn-nav-link ${isActive ? "active" : ""}`}>
            {t.nav.clinic}
          </NavLink>
          {user?.role === "super_admin" && (
            <NavLink to="/super-admin" className={({ isActive }) => `sn-nav-link ${isActive ? "active" : ""}`}>
              {t.nav.superAdmin}
            </NavLink>
          )}
        </nav>

        <div className="sn-nav-actions">
          <div className="sn-lang-group" role="group" aria-label="Language switcher">
            {["uz", "ru", "en"].map((code) => (
              <button
                key={code}
                type="button"
                className={`sn-lang-btn ${lang === code ? "active" : ""}`}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="sn-icon-btn"
            onClick={toggleTheme}
            title={theme === "light" ? t.nav.darkMode : t.nav.lightMode}
            aria-label={theme === "light" ? t.nav.darkMode : t.nav.lightMode}
          >
            {theme === "light" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>

          <button type="button" className="btn btn-danger btn-sm sn-desktop-only" onClick={onOpenSos}>
            {t.nav.sos}
          </button>

          <button type="button" className="btn btn-primary btn-sm sn-desktop-only" onClick={() => onOpenBooking()}>
            {t.nav.bookNow}
          </button>

          {isAuthenticated ? (
            <div className="sn-desktop-only" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <Link to="/profile" className="sn-user-pill">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.username} className="sn-avatar-mini" />
                ) : (
                  <span className="sn-avatar-mini">{initials}</span>
                )}
                <span>{user.firstname || user.username}</span>
              </Link>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <div className="sn-desktop-only" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <Link to="/login" className="btn btn-outline btn-sm">
                {t.nav.login}
              </Link>
              <Link to="/signup" className="btn btn-medical btn-sm">
                {t.nav.signup}
              </Link>
            </div>
          )}

          <button
            type="button"
            className="sn-icon-btn sn-mobile-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="sn-mobile-drawer anim-fade-in">
          <NavLink to="/" end className="sn-nav-link" onClick={() => setMenuOpen(false)}>
            {t.nav.home}
          </NavLink>
          <NavLink to="/services" className="sn-nav-link" onClick={() => setMenuOpen(false)}>
            {t.nav.services}
          </NavLink>
          <NavLink to="/doctors" className="sn-nav-link" onClick={() => setMenuOpen(false)}>
            {t.nav.doctors}
          </NavLink>
          <NavLink to="/clinic" className="sn-nav-link" onClick={() => setMenuOpen(false)}>
            {t.nav.clinic}
          </NavLink>
          {user?.role === "super_admin" && (
            <NavLink to="/super-admin" className="sn-nav-link" onClick={() => setMenuOpen(false)}>
              {t.nav.superAdmin}
            </NavLink>
          )}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", paddingTop: "8px" }}>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                setMenuOpen(false);
                onOpenSos();
              }}
            >
              {t.nav.sos}
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setMenuOpen(false);
                onOpenBooking();
              }}
            >
              {t.nav.bookNow}
            </button>
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(false)}>
                  {t.nav.profile}
                </Link>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(false)}>
                  {t.nav.login}
                </Link>
                <Link to="/signup" className="btn btn-medical btn-sm" onClick={() => setMenuOpen(false)}>
                  {t.nav.signup}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
