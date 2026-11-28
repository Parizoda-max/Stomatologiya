import { Suspense, lazy, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Footer from "./components/footer/Footer";
import BookingModal from "./components/modals/BookingModal";
import SosModal from "./components/modals/SosModal";
import Navbar from "./components/navbar/Navbar";
import { AuthProvider } from "./context/AuthContext";
import { I18nProvider } from "./context/I18nContext";
import { ThemeProvider } from "./context/ThemeContext";
import ClinicPage from "./pages/ClinicPage";
import DoctorsPage from "./pages/DoctorsPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import ServicesPage from "./pages/ServicesPage";

const SuperAdminPage = lazy(() => import("./pages/SuperAdminPage"));

export default function App() {
  const [sosOpen, setSosOpen] = useState(false);
  const [bookingState, setBookingState] = useState({ isOpen: false, context: null });

  const openBooking = (context = null) => setBookingState({ isOpen: true, context });
  const closeBooking = () => setBookingState({ isOpen: false, context: null });

  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <BrowserRouter>
            <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
              <Navbar onOpenSos={() => setSosOpen(true)} onOpenBooking={openBooking} />

              <main style={{ flex: "1" }}>
                <Routes>
                  <Route path="/" element={<HomePage onOpenBooking={openBooking} onOpenSos={() => setSosOpen(true)} />} />
                  <Route path="/services" element={<ServicesPage onOpenBooking={openBooking} />} />
                  <Route path="/doctors" element={<DoctorsPage onOpenBooking={openBooking} />} />
                  <Route path="/clinic" element={<ClinicPage onOpenBooking={openBooking} onOpenSos={() => setSosOpen(true)} />} />
                  <Route path="/login" element={<LoginPage initialTab="login" />} />
                  <Route path="/signup" element={<LoginPage initialTab="register" />} />
                  <Route path="/register" element={<LoginPage initialTab="register" />} />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/super-admin"
                    element={
                      <ProtectedRoute requiredRole="super_admin">
                        <Suspense fallback={<div className="container page-section">Loading...</div>}>
                          <SuperAdminPage />
                        </Suspense>
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>

              <Footer onOpenSos={() => setSosOpen(true)} />

              {bookingState.isOpen && (
                <BookingModal
                  onClose={closeBooking}
                  initialContext={bookingState.context}
                />
              )}
              {sosOpen && <SosModal onClose={() => setSosOpen(false)} />}
            </div>
          </BrowserRouter>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
