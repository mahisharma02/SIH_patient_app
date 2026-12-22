import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Search, User, AlertTriangle, CheckCircle, Clock, ChevronRight, Filter, Siren, Inbox, Globe } from "lucide-react"
import { mockPatients, type MockPatientRecord } from "../data/mockData"
import { Card, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { useAuth } from "../context/AuthContext"
import { useCases } from "../context/CaseContext"
import { useSession } from "../context/SessionContext"
import type { CaseStatus } from "../data/cases"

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

const caseStatusLabel: Record<CaseStatus, MockPatientRecord["status"]> = {
  DRAFT: "Waiting",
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
  const { state: session } = useSession()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All")

  // Get cases assigned to this doctor
  const doctor = user?.role === "DOCTOR" ? user : null
  const doctorId = doctor?.doctorId ?? ""
  const assignedCases = getAssignedCases(doctorId)

  // Map assigned cases to robust patient records, creating fallbacks for newly registered patients not in mock list
  const baseList: MockPatientRecord[] = assignedCases.map(c => {
    const mockP = mockPatients.find(p => p.id === c.patientId)
    const current = session.patient?.id === c.patientId ? session.patient : null
    const mappedStatus = caseStatusLabel[c.status]
    const status = mappedStatus === "Waiting" && (mockP?.status === "Priority" || current?.redFlags?.length)
      ? "Priority" : mappedStatus
    if (mockP) return { ...mockP, status }
    return {
      id: c.patientId,
      name: c.patientName,
      age: current?.age ?? 0,
      gender: current?.gender ?? "Unknown",
      bloodGroup: "-",
      contact: "",
      status,
      chiefComplaint: current ? session.clinicalHistory.chiefComplaint : "",
      pmh: current ? session.clinicalHistory.pmh : "",
      medications: current ? session.clinicalHistory.medications : [],
      allergies: current ? session.clinicalHistory.allergies : [],
      completeness: current ? session.clinicalHistory.completeness : 0,
      redFlags: current?.redFlags ?? []
    }
  })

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
              <p className="text-xs text-medical-300 font-semibold uppercase tracking-wider mb-1">Assigned Cases</p>
              <p className="text-4xl font-extrabold">{assignedCases.length}</p>
              <p className="text-xs text-medical-400 mt-1">waiting for review</p>
            </div>
          </CardContent>
        </Card>
      )}
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Patients</h1>
          <p className="text-slate-500 mt-1">
            {baseList.length} patients assigned to you
            {priorityCount > 0 && <span className="ml-2 text-red-600 font-bold">· {priorityCount} priority</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-400 bg-white border border-slate-200 px-4 py-2 rounded-xl">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
          </div>
        </div>
      </div>

      {/* Assigned cases callout */}
      {assignedCases.length === 0 && (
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
                        <span>{patient.age > 0 ? `${patient.age}y` : "Age not recorded"} · {patient.gender}</span>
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

