import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Search, User, AlertTriangle, CheckCircle, Clock, ChevronRight, Filter, Siren, Inbox, Globe } from "lucide-react"
import { mockPatients, type MockPatientRecord } from "../data/mockData"
import { Card, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { useAuth } from "../context/AuthContext"
import { useCases } from "../context/CaseContext"

type ViewMode = "assigned" | "all"
type StatusFilter = "All" | "Waiting" | "In Review" | "Ready" | "Completed" | "Priority"

const statusConfig: Record<
  MockPatientRecord["status"],
  { label: string; color: string; icon: React.ElementType }
> = {
  Waiting:    { label: "Waiting",    color: "text-amber-700  bg-amber-50  border-amber-200",       icon: Clock },
  "In Review":{ label: "In Review",  color: "text-blue-700   bg-blue-50   border-blue-200",         icon: Filter },
  Ready:      { label: "Ready",      color: "text-success-700 bg-success-50 border-success-200",   icon: CheckCircle },
  Completed:  { label: "Completed",  color: "text-slate-600  bg-slate-100 border-slate-200",       icon: CheckCircle },
  Priority:   { label: "Priority",   color: "text-red-700    bg-red-50    border-red-400",          icon: Siren },
}

const caseStatusLabel: Record<string, string> = {
  WAITING_FOR_DOCTOR: "Waiting",
  IN_REVIEW: "In Review",
  VERIFIED: "Ready",
  CONSULTATION_STARTED: "In Review",
  COMPLETED: "Completed"
}

export function DoctorPatients() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { getAssignedCases } = useCases()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All")
  const [viewMode, setViewMode] = useState<ViewMode>("assigned")

  // Get cases assigned to this doctor
  const doctor = user?.role === "DOCTOR" ? user : null
  const doctorId = doctor?.doctorId ?? ""
  const assignedCases = getAssignedCases(doctorId)

  // Build patient list: for assigned view, use submitted cases + enrich with mock patient data
  const assignedPatientIds = assignedCases.map(c => c.patientId)

  // Merge: first show assigned patients, then all others
  const allPatients = mockPatients
  const assignedPatients = allPatients.filter(p => assignedPatientIds.includes(p.id))

  const baseList = viewMode === "assigned" ? assignedPatients : allPatients

  const statusCounts = baseList.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1
    return acc
  }, {})

  const priorityCount = baseList.filter(p => p.status === "Priority").length

  const filtered = baseList.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === "All" || p.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Sort: Priority patients first
  const sorted = [...filtered].sort((a, b) => {
    if (a.status === "Priority" && b.status !== "Priority") return -1
    if (b.status === "Priority" && a.status !== "Priority") return 1
    return 0
  })

  return (
    <div className="space-y-8 animate-in fade-in">

      {/* ── DOCTOR SELF-PROFILE BANNER ── */}
      {doctor && (
        <Card className="border-slate-200 shadow-sm bg-gradient-to-r from-medical-950 to-medical-800 text-white overflow-hidden">
          <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-2xl font-extrabold shrink-0">
              {doctor.doctorName?.charAt(4) ?? "D"}
            </div>
            <div className="flex-1">
              <p className="text-medical-300 text-xs font-bold uppercase tracking-wider mb-1">{(doctor as any).doctorId ?? ""}</p>
              <h2 className="text-2xl font-extrabold mb-0.5">{doctor.doctorName}</h2>
              <p className="text-medical-200 font-semibold text-sm mb-3">
                {(doctor as any).role_title ?? ""} · {(doctor as any).specialisation ?? doctor.department}
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-medical-300">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {(doctor as any).experience ?? ""} experience
                </span>
                <span className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4" />
                  {((doctor as any).languages ?? []).join(" • ")}
                </span>
                <span className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    (doctor as any).availability === "Available" ? "bg-success-400 animate-pulse" :
                    (doctor as any).availability === "Busy" ? "bg-amber-400" : "bg-slate-500"
                  }`} />
                  {(doctor as any).availability ?? ""}
                </span>
              </div>
            </div>
            <div className="text-right hidden md:block">
              <p className="text-xs text-medical-300 font-semibold uppercase tracking-wider mb-1">Today's Queue</p>
              <p className="text-4xl font-extrabold">{assignedCases.length}</p>
              <p className="text-xs text-medical-400 mt-1">cases assigned</p>
            </div>
          </CardContent>
        </Card>
      )}
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Patients</h1>
          <p className="text-slate-500 mt-1">
            {baseList.length} patients{viewMode === "assigned" ? " assigned to you" : " total"}
            {priorityCount > 0 && <span className="ml-2 text-red-600 font-bold">· {priorityCount} priority</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* View mode toggle */}
          <div className="flex bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode("assigned")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                viewMode === "assigned" ? "bg-white text-medical-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Inbox className="w-4 h-4 inline mr-1.5" />
              Assigned to Me
              {assignedCases.length > 0 && (
                <span className="ml-2 bg-medical-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {assignedCases.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setViewMode("all")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                viewMode === "all" ? "bg-white text-medical-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              All Patients
            </button>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-400 bg-white border border-slate-200 px-4 py-2 rounded-xl">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
          </div>
        </div>
      </div>

      {/* Assigned cases callout */}
      {viewMode === "assigned" && assignedCases.length > 0 && (
        <div className="bg-medical-50 border border-medical-200 rounded-xl px-5 py-4 space-y-3">
          <p className="text-sm font-bold text-medical-900 uppercase tracking-wider">Newly Assigned Cases</p>
          <div className="space-y-2">
            {assignedCases.map(c => (
              <div key={c.id} className="flex items-center justify-between bg-white border border-medical-100 rounded-lg px-4 py-3">
                <div>
                  <p className="font-bold text-slate-900">{c.patientName}</p>
                  <p className="text-xs text-slate-500">
                    {c.consultationType} · {c.id} · 
                    <span className={`ml-1 font-semibold ${c.status === "WAITING_FOR_DOCTOR" ? "text-amber-600" : "text-blue-600"}`}>
                      {caseStatusLabel[c.status] || c.status}
                    </span>
                  </p>
                </div>
                <Button size="sm" className="bg-medical-700 hover:bg-medical-800" onClick={() => navigate(`/doctor/patient/${c.patientId}`)}>
                  Open Case <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === "assigned" && assignedCases.length === 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-8 py-10 text-center">
          <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-xl font-bold text-slate-700 mb-2">No cases assigned to you yet</p>
          <p className="text-slate-500">Cases submitted by patients will appear here once they choose you as their doctor.</p>
        </div>
      )}

      {/* Search + filters */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-5 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient name or ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-medical-500 text-base"
            />
          </div>

          {/* Status filters */}
          <div className="flex flex-wrap gap-2">
            {(["All", "Waiting", "In Review", "Ready", "Completed", "Priority"] as StatusFilter[]).map(f => {
              const count = f === "All" ? baseList.length : (statusCounts[f] || 0)
              const isActive = statusFilter === f
              const isPriority = f === "Priority"
              return (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                    isActive
                      ? isPriority
                        ? "bg-red-600 text-white border-red-600 shadow-sm"
                        : "bg-medical-700 text-white border-medical-700 shadow-sm"
                      : isPriority && count > 0
                        ? "bg-red-50 text-red-700 border-red-300 hover:border-red-500"
                        : "bg-white text-slate-600 border-slate-200 hover:border-medical-300 hover:text-medical-700"
                  }`}
                >
                  {isPriority && count > 0 && "🔴 "}{f} <span className="ml-1 opacity-70">({count})</span>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Patient table */}
      <div className="space-y-3">
        {sorted.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">No patients found</p>
          </div>
        ) : (
          sorted.map(patient => {
            const cfg = statusConfig[patient.status]
            const StatusIcon = cfg.icon
            const isPriority = patient.status === "Priority"
            // Check if this patient has a case assigned to this doctor
            const matchedCase = assignedCases.find(c => c.patientId === patient.id)

            return (
              <Card
                key={patient.id}
                className={`border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group ${
                  isPriority
                    ? "border-2 border-red-400 bg-red-50/30 hover:bg-red-50/60"
                    : matchedCase
                      ? "border-2 border-medical-300 bg-medical-50/20"
                      : ""
                }`}
                onClick={() => navigate(`/doctor/patient/${patient.id}`)}
              >
                <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {/* Patient info */}
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shrink-0 ${
                      isPriority ? "bg-red-100 text-red-700 ring-2 ring-red-300" : "bg-medical-100 text-medical-700"
                    }`}>
                      {patient.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className={`text-lg font-bold transition-colors ${
                          isPriority ? "text-red-900" : "text-slate-900 group-hover:text-medical-700"
                        }`}>
                          {patient.name}
                        </h3>
                        {isPriority && (
                          <span className="flex items-center gap-1 text-red-700 text-xs font-bold bg-red-100 border border-red-300 px-2 py-0.5 rounded-full animate-pulse">
                            <AlertTriangle className="w-3 h-3" /> Priority — Review Immediately
                          </span>
                        )}
                        {matchedCase && !isPriority && (
                          <span className="text-xs font-bold bg-medical-100 text-medical-800 border border-medical-200 px-2 py-0.5 rounded-full">
                            Assigned to You
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-500 mt-0.5 flex-wrap">
                        <span className="font-mono font-semibold">{patient.id}</span>
                        <span>·</span>
                        <span>{patient.age}y · {patient.gender}</span>
                        <span>·</span>
                        <span className={`font-medium ${
                          isPriority ? "text-red-700 font-bold" : "text-slate-700"
                        }`}>{patient.chiefComplaint}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex items-center gap-4 ml-16 sm:ml-0">
                    {/* Completeness */}
                    <div className="hidden md:block text-center">
                      <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">History</div>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isPriority ? "bg-red-500" : "bg-medical-500"
                            }`}
                            style={{ width: `${patient.completeness}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-600">{patient.completeness}%</span>
                      </div>
                    </div>

                    {/* Status badge */}
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold border ${cfg.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      {cfg.label}
                    </div>

                    {/* View button */}
                    <Button
                      size="sm"
                      className={`hidden sm:flex gap-2 ${
                        isPriority
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-medical-700 hover:bg-medical-800"
                      }`}
                      onClick={e => { e.stopPropagation(); navigate(`/doctor/patient/${patient.id}`) }}
                    >
                      View Case <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
