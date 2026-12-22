import { Outlet, NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useCases } from "../context/CaseContext"
import { Activity, Users, LogOut, Bell } from "lucide-react"

export function DoctorLayout() {
  const { user, logout } = useAuth()
  const { getAssignedCases } = useCases()
  const navigate = useNavigate()

  const doctor = user?.role === "DOCTOR" ? user : null
  const doctorId = doctor?.doctorId || ""
  const assignedCases = getAssignedCases(doctorId)
  const waitingCount = assignedCases.filter(c => c.status === "WAITING_FOR_DOCTOR").length

  const handleLogout = () => {
    logout()
    navigate("/login", { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* ── DOCTOR HEADER ── */}
      <header className="bg-medical-950 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              MediKiosk <span className="font-normal text-medical-300">| Doctor Workspace</span>
            </span>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/doctor/patients"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isActive ? "bg-white/15 text-white" : "text-medical-300 hover:text-white hover:bg-white/10"
                }`
              }
            >
              <Users className="w-4 h-4" /> Patients
            </NavLink>
          </nav>

          {/* Doctor info + logout */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col text-right">
              <span className="font-bold text-sm">{doctor?.doctorName ?? "Doctor"}</span>
              <span className="text-xs text-medical-300">
                {doctor?.role === "DOCTOR" ? (doctor as any).specialisation ?? doctor?.department : doctor?.department}
              </span>
            </div>

            {/* Notification bell */}
            <button
              className="relative p-2 rounded-xl text-medical-300 hover:text-white hover:bg-white/10 transition-all"
              onClick={() => navigate("/doctor/patients")}
              title="New cases assigned to you"
            >
              <Bell className="w-5 h-5" />
              {waitingCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                  {waitingCount}
                </span>
              )}
            </button>

            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-medical-800 flex items-center justify-center text-sm font-bold">
                {doctor?.doctorName?.charAt(4) ?? "D"}
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-success-500 rounded-full border-2 border-medical-950" />
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-medical-300 hover:text-white font-semibold text-sm border border-medical-800 hover:border-medical-600 rounded-xl px-3 py-2 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── PAGE CONTENT ── */}
      <main className="max-w-[1600px] mx-auto px-4 md:px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}
