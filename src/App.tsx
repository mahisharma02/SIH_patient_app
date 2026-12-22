import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"

// Contexts
import { SessionProvider } from "./context/SessionContext"
import { AuthProvider } from "./context/AuthContext"
import { CaseProvider } from "./context/CaseContext"

// Route guard
import { ProtectedRoute } from "./components/shared/ProtectedRoute"

// Auth / Entry
import { LoginPage } from "./pages/LoginPage"

// Patient portal layout + pages
import { PatientLayout } from "./layouts/PatientLayout"
import { PatientHome } from "./pages/PatientHome"
import { PatientIdentification } from "./pages/PatientIdentification"
import { Consent } from "./pages/Consent"
import { PreConsultation } from "./pages/PreConsultation"
import { AyushConsultation } from "./pages/AyushConsultation"
import { Documents } from "./pages/Documents"
import { MedicalRecords } from "./pages/MedicalRecords"
import { HealthJourney } from "./pages/HealthJourney"
import { SelectConsultationType } from "./pages/SelectConsultationType"
import { DoctorSelection } from "./pages/DoctorSelection"
import { CaseReview } from "./pages/CaseReview"
import { CaseStatus } from "./pages/CaseStatus"

// Doctor portal layout + pages
import { DoctorLayout } from "./layouts/DoctorLayout"
import { DoctorPatients } from "./pages/DoctorPatients"
import { DoctorDashboard } from "./pages/DoctorDashboard"

// Dev-only
import { DemoControls } from "./pages/DemoControls"

function App() {
  return (
    <AuthProvider>
      <CaseProvider>
        <SessionProvider>
          <Router>
          <Routes>
            {/* ── Root redirect ── */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* ── Login / role selection ── */}
            <Route path="/login" element={<LoginPage />} />

            {/* ══ PATIENT PORTAL ══════════════════════════════════════════════ */}
            <Route
              path="/patient"
              element={
                <ProtectedRoute requireRole="PATIENT">
                  <PatientLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="home" replace />} />
              <Route path="home"             element={<PatientHome />} />
              <Route path="identify"         element={<PatientIdentification />} />
              <Route path="select-type"      element={<SelectConsultationType />} />
              <Route path="choose-doctor"    element={<DoctorSelection />} />
              <Route path="consent"          element={<Consent />} />
              <Route path="pre-consultation" element={<PreConsultation />} />
              <Route path="ayush"            element={<AyushConsultation />} />
              <Route path="documents"        element={<Documents />} />
              <Route path="review"           element={<CaseReview />} />
              <Route path="status"           element={<CaseStatus />} />
              <Route path="records"          element={<MedicalRecords />} />
              <Route path="health-journey"   element={<HealthJourney />} />
            </Route>

            {/* ══ DOCTOR PORTAL ═══════════════════════════════════════════════ */}
            <Route
              path="/doctor"
              element={
                <ProtectedRoute requireRole="DOCTOR">
                  <DoctorLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="patients" replace />} />
              <Route path="patients"               element={<DoctorPatients />} />
              <Route path="patient/:patientId"     element={<DoctorDashboard />} />
            </Route>

            {/* ══ DEV ONLY ════════════════════════════════════════════════════ */}
            <Route path="/demo" element={<DemoControls />} />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
        </SessionProvider>
      </CaseProvider>
    </AuthProvider>
  )
}

export default App
