import { Outlet, NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useSession } from "../context/SessionContext"
import { Activity, Home, FileText, BookOpen, Heart, LogOut, Globe, ZoomIn, Moon, Volume2 } from "lucide-react"

export function PatientLayout() {
  const { user, logout } = useAuth()
  const { state } = useSession()
  const navigate = useNavigate()

  const patientUser = user?.role === "PATIENT" ? user : null

  const handleLogout = () => {
    logout()
    navigate("/login", { replace: true })
  }

  const navItems = [
    { to: "/patient/home",           label: "Home",             icon: Home },
    { to: "/patient/pre-consultation", label: "Consultation",   icon: FileText },
    { to: "/patient/documents",      label: "Documents",        icon: BookOpen },
    { to: "/patient/records",        label: "My Records",       icon: FileText },
    { to: "/patient/health-journey", label: "Health Journey",   icon: Heart },
  ]

  const textSizeClass = {
    normal: "text-base",
    large: "text-lg md:text-xl",
    xlarge: "text-xl md:text-2xl",
  }[state.accessibility.textSize]

  const highContrastClass = state.accessibility.highContrast
    ? "contrast-125 saturate-150 bg-white text-black"
    : "bg-slate-50 text-slate-900"

  return (
    <div className={`min-h-screen font-sans transition-all duration-300 ${textSizeClass} ${highContrastClass}`}>
      {/* ── TOP HEADER ── */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-medical-700 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold text-medical-950 tracking-tight">
              MediKiosk <span className="text-medical-400 font-normal text-base hidden sm:inline">| Patient Portal</span>
            </span>
          </div>

          {/* Accessibility quick controls */}
          <div className="hidden md:flex items-center gap-2">
            <AccessibilityBar />
          </div>

          {/* Patient info + logout */}
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="font-bold text-slate-900 text-sm leading-tight">{patientUser?.patientName}</p>
              <p className="text-xs text-slate-500 font-mono">{patientUser?.patientId}</p>
            </div>
            <div className="w-9 h-9 bg-medical-100 rounded-full flex items-center justify-center text-medical-700 font-bold text-sm">
              {patientUser?.patientName?.charAt(0) ?? "P"}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-slate-500 hover:text-red-600 font-semibold text-sm border border-slate-200 hover:border-red-200 rounded-xl px-3 py-2 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* ── NAV BAR ── */}
        <div className="border-t border-slate-100 bg-slate-50/80">
          <div className="max-w-[1400px] mx-auto px-4 md:px-8">
            <nav className="flex overflow-x-auto gap-1 py-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? "bg-medical-700 text-white shadow-sm"
                        : "text-slate-600 hover:bg-white hover:text-medical-700"
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* ── PAGE CONTENT ── */}
      <main className="max-w-[1400px] mx-auto px-4 py-8 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}

// Inline accessibility bar — reuses session context
function AccessibilityBar() {
  const { state, setAccessibility, setAudioAssistance } = useSession()

  return (
    <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
      <button
        onClick={() => {
          const sizes = ["normal", "large", "xlarge"] as const
          const next = sizes[(sizes.indexOf(state.accessibility.textSize as any) + 1) % sizes.length]
          setAccessibility({ textSize: next })
        }}
        title="Cycle text size"
        className="p-2 rounded-lg text-slate-500 hover:text-medical-700 hover:bg-white transition-colors"
      >
        <ZoomIn className="w-4 h-4" />
      </button>
      <button
        onClick={() => setAccessibility({ highContrast: !state.accessibility.highContrast })}
        title="Toggle high contrast"
        className={`p-2 rounded-lg transition-colors ${state.accessibility.highContrast ? "bg-white text-medical-700" : "text-slate-500 hover:bg-white hover:text-medical-700"}`}
      >
        <Moon className="w-4 h-4" />
      </button>
      <button
        onClick={() => setAudioAssistance(!state.accessibility.audioAssistance)}
        title="Audio assistance"
        className={`p-2 rounded-lg transition-colors ${state.accessibility.audioAssistance ? "bg-white text-medical-700" : "text-slate-500 hover:bg-white hover:text-medical-700"}`}
      >
        <Volume2 className="w-4 h-4" />
      </button>
      <button
        title="Language"
        className="p-2 rounded-lg text-slate-500 hover:text-medical-700 hover:bg-white transition-colors text-xs font-bold"
      >
        <Globe className="w-4 h-4" />
      </button>
    </div>
  )
}

