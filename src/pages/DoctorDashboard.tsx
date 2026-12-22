import { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getPatientById } from "../data/mockData"
import { mockPatients } from "../data/mockData"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Badge } from "../components/ui/Badge"
import {
  User, CheckCircle, AlertTriangle, FileText, Pill, Activity, Edit3,
  Save, ChevronRight, Stethoscope, AlertOctagon, Info, ArrowLeft,
  ChevronLeft, Heart, Users, BookOpen, Leaf
} from "lucide-react"
import { useSession } from "../context/SessionContext"
import { useAuth } from "../context/AuthContext"
import { useCases } from "../context/CaseContext"

export function DoctorDashboard() {
  const { patientId } = useParams<{ patientId: string }>()
  const navigate = useNavigate()
  const { state: sessionState, setClinicalHistory, setVerificationStatus, addToJourney } = useSession()
  const { user } = useAuth()
  const { getPatientCase, updateCaseStatus } = useCases()

  const [isEditing, setIsEditing] = useState(false)
  const [showRawResponses, setShowRawResponses] = useState(false)
  const [localPmh, setLocalPmh] = useState<string | null>(null)
  const [showConfirmVerify, setShowConfirmVerify] = useState(false)
  const [missingInfoError, setMissingInfoError] = useState(false)
  const [showConfirmComplete, setShowConfirmComplete] = useState(false)
  const [viewCompletedSummary, setViewCompletedSummary] = useState(false)

  // Get the case from CaseContext
  const pCase = getPatientCase(patientId ?? "")
  const currentDoctorId = user?.role === "DOCTOR" ? user.doctorId : ""
  
  if (pCase && pCase.doctorId !== currentDoctorId) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-3xl font-bold text-slate-700">Access Denied</h2>
        <p className="text-slate-500">This patient's case is assigned to another doctor.</p>
        <Button onClick={() => navigate("/doctor/patients")} className="bg-medical-700 hover:bg-medical-800">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Patient List
        </Button>
      </div>
    )
  }
  // Use persistent case status or fallback to session
  const verificationStatus = pCase?.status === "VERIFIED" || pCase?.status === "CONSULTATION_STARTED" || pCase?.status === "COMPLETED" 
    ? "VERIFIED" 
    : sessionState.verification.status === "VERIFIED" ? "VERIFIED" : "DRAFT"

  const verifiedAt = sessionState.verification.timestamp 
    ? new Date(sessionState.verification.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) 
    : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  
  const verifiedBy = pCase?.status === "VERIFIED" ? pCase.doctorName : sessionState.verification.verifiedBy || "Doctor"

  // Get rich patient from the full list
  const richPatient = getPatientById(patientId ?? "")
  // Also get the flat patient for backward compat (used in some display)
  const patient = mockPatients.find(p => p.id === patientId)

  // If the session has data for this patient, merge it; otherwise use mock
  const chiefComplaint = patientId === sessionState.patient?.id
    ? (sessionState.clinicalHistory.chiefComplaint || richPatient?.chiefComplaint)
    : richPatient?.chiefComplaint

  const pmh = localPmh ?? (
    patientId === sessionState.patient?.id
      ? (sessionState.clinicalHistory.pmh || richPatient?.pmh)
      : richPatient?.pmh
  )

  const medications = patientId === sessionState.patient?.id
    ? (sessionState.clinicalHistory.medications.length > 0 ? sessionState.clinicalHistory.medications : richPatient?.medications)
    : richPatient?.medications

  const allergies = patientId === sessionState.patient?.id
    ? (sessionState.clinicalHistory.allergies.length > 0 ? sessionState.clinicalHistory.allergies : richPatient?.allergies)
    : richPatient?.allergies

  const documents = patientId === sessionState.patient?.id ? sessionState.documents : []
  const completeness = patient?.completeness ?? 70
  const isEmergency = patient?.status === "Priority" || (patient?.redFlags?.length ?? 0) > 0
  const doctorName = user?.role === "DOCTOR" ? user.doctorName : "Dr. Ananya Sharma"

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
          <User className="w-10 h-10 text-slate-400" />
        </div>
        <h2 className="text-3xl font-bold text-slate-700">Patient not found</h2>
        <p className="text-slate-500">No patient record exists for ID: {patientId}</p>
        <Button onClick={() => navigate("/doctor/patients")} className="bg-medical-700 hover:bg-medical-800">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Patient List
        </Button>
      </div>
    )
  }

  const handleEditToggle = () => {
    if (isEditing) {
      // Save changes
      if (patientId === sessionState.patient?.id) {
        setClinicalHistory({ pmh: localPmh ?? "" })
      }
    } else {
      // Start editing
      setLocalPmh(pmh ?? "")
    }
    setIsEditing(!isEditing)
  }

  const handleVerifyClick = () => {
    // Check if required info is completely missing (simplified logic)
    if (!chiefComplaint || !pmh) {
      setMissingInfoError(true)
      setTimeout(() => setMissingInfoError(false), 4000)
      return
    }
    setShowConfirmVerify(true)
  }

  const handleConfirmVerify = () => {
    const dName = user?.role === "DOCTOR" ? user.doctorName : "Doctor"
    if (pCase) {
      updateCaseStatus(pCase.id, "VERIFIED")
    }
    setVerificationStatus("VERIFIED", dName)
    setShowConfirmVerify(false)
  }

  const handleStartConsultation = () => {
    if (pCase) {
      updateCaseStatus(pCase.id, "CONSULTATION_STARTED")
    }
    setVerificationStatus("CONSULTATION", user?.role === "DOCTOR" ? user.doctorName : "Doctor")
    // Navigate is disabled here so we just stay and show the consultation UI block
  }

  const confirmComplete = () => {
    if (pCase) {
      updateCaseStatus(pCase.id, "COMPLETED")
      addToJourney({
        year: new Date().getFullYear().toString(),
        title: `${pCase.consultationType} Clinical Consultation`,
        description: `Completed by ${doctorName}`,
        isCurrent: true
      })
    }
    // Set verification status back from CONSULTATION to prevent stuck UI
    setVerificationStatus("VERIFIED", doctorName)
    setShowConfirmComplete(false)
  }

  if (pCase?.status === "COMPLETED" && !viewCompletedSummary) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center animate-in fade-in zoom-in-95">
        <div className="bg-white p-12 rounded-3xl shadow-xl max-w-lg w-full space-y-6">
          <div className="w-24 h-24 bg-success-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-12 h-12 text-success-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center justify-center gap-2">✓ Consultation Completed</h1>
          <p className="text-slate-600 text-lg">Your consultation with <span className="font-bold text-slate-900">{patient.name}</span> has been completed.</p>
          <div className="flex flex-col gap-3 pt-4">
            <Button onClick={() => setViewCompletedSummary(true)} className="w-full bg-medical-700 hover:bg-medical-800 text-lg py-6">
              View Consultation Summary
            </Button>
            <Button variant="outline" onClick={() => navigate("/doctor/patients")} className="w-full py-6 text-lg border-medical-200 text-medical-700">
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (sessionState.verification.status === "CONSULTATION" || pCase?.status === "CONSULTATION_STARTED") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center relative animate-in fade-in">
        <div className="bg-white p-12 rounded-3xl shadow-xl max-w-lg w-full space-y-6">
          <div className="w-24 h-24 bg-medical-100 rounded-full flex items-center justify-center mx-auto relative">
             <Stethoscope className="w-12 h-12 text-medical-600" />
             <span className="absolute top-0 right-0 w-4 h-4 bg-success-500 border-2 border-white rounded-full animate-pulse"></span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center justify-center gap-3">
            <div className="w-3 h-3 bg-success-500 rounded-full animate-pulse"></div> Consultation In Progress
          </h1>
          <div className="text-left bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-3">
            <p className="flex justify-between font-medium text-slate-700 text-lg">
              <span>Patient:</span> <span className="text-slate-900 font-bold">{patient.name}</span>
            </p>
            <p className="flex justify-between font-medium text-slate-700 text-lg">
              <span>Case ID:</span>
              <span className="text-slate-900 font-mono font-bold">{pCase?.id}</span>
            </p>
          </div>
          <div className="pt-4 space-y-3">
             <Button size="lg" className="w-full bg-success-600 hover:bg-success-700 text-lg py-6 shadow-lg" onClick={() => setShowConfirmComplete(true)}>
                Complete Consultation <CheckCircle className="w-5 h-5 ml-2" />
             </Button>
             <Button variant="outline" onClick={() => navigate("/doctor/patients")} className="w-full py-6">
               <ChevronLeft className="w-4 h-4 mr-2" /> Suspend & Return
             </Button>
          </div>
        </div>

        {showConfirmComplete && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-in zoom-in-95 text-center">
              <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mb-6 mx-auto">
                <CheckCircle className="w-8 h-8 text-success-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Complete this consultation?</h2>
              <p className="text-slate-600 mb-8 text-lg">Once completed, this consultation will be marked as finished and the patient will be updated.</p>
              <div className="flex gap-4">
                <Button variant="outline" className="flex-1 py-6 text-lg" onClick={() => setShowConfirmComplete(false)}>
                  Cancel
                </Button>
                <Button className="flex-1 py-6 bg-success-600 hover:bg-success-700 text-lg" onClick={confirmComplete}>
                  Complete Consultation
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="pb-28 space-y-6 animate-in fade-in">

      {/* Back breadcrumb */}
      <button
        onClick={() => navigate("/doctor/patients")}
        className="flex items-center gap-2 text-slate-500 hover:text-medical-700 font-semibold text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Patient List
      </button>

      {/* Patient header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl shrink-0 ${isEmergency ? "bg-red-100 text-red-700" : "bg-medical-100 text-medical-700"}`}>
            {patient.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{patient.name}</h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-1 text-sm font-medium text-slate-600">
              <span>{patient.age} years · {patient.gender} · {patient.bloodGroup}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <span className="font-mono">{patient.id}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <span>{new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className={`px-3 py-1.5 font-bold text-sm ${
              pCase?.status === "COMPLETED" ? "text-success-700 border-success-300 bg-success-50" :
              verificationStatus === "VERIFIED" ? "text-medical-700 border-medical-300 bg-medical-50" :
              pCase?.status === "IN_REVIEW" ? "text-blue-700 border-blue-300 bg-blue-50" :
              pCase?.status === "WAITING_FOR_DOCTOR" ? "text-amber-700 border-amber-300 bg-amber-50" :
              "text-slate-600 border-slate-200 bg-slate-100"
            }`}
          >
            {pCase?.status === "COMPLETED" ? "✓ Consultation Completed" :
             verificationStatus === "VERIFIED" ? "Verified" : (
              pCase?.status === "WAITING_FOR_DOCTOR" ? "Waiting" :
              pCase?.status === "IN_REVIEW" ? "In Review" :
              patient.status
            )}
          </Badge>
        </div>
      </div>

      {/* Red flags */}
      {isEmergency ? (
        <div className="bg-red-50 border-2 border-red-500 rounded-2xl p-6 flex items-start gap-4">
          <AlertOctagon className="w-8 h-8 text-red-600 shrink-0 mt-1" />
          <div>
            <h3 className="text-xl font-bold text-red-900 uppercase tracking-wide">Priority Triage</h3>
            <p className="text-red-800 font-medium mt-1">Potential emergency symptoms detected. Please review immediately.</p>
            <ul className="mt-3 flex flex-wrap gap-3">
              {patient.redFlags.map((flag, i) => (
                <li key={i} className="bg-white text-red-700 px-3 py-1 rounded-full text-sm font-bold border border-red-200">
                  {flag}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="bg-success-50 border border-success-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle className="w-6 h-6 text-success-600 shrink-0" />
          <span className="text-success-800 font-medium">No immediate red flags detected.</span>
        </div>
      )}

      {/* Main 2-column layout */}
      <div className="grid lg:grid-cols-3 gap-6 items-start">

        {/* LEFT: Clinical details */}
        <div className="lg:col-span-2 space-y-6">

          {/* Chief complaint */}
          <Card className="border-medical-200 shadow-sm border-t-4 border-t-medical-600">
            <CardHeader className="pb-4 bg-medical-50/50">
              <CardTitle className="text-xl flex items-center gap-2 text-medical-900">
                <Activity className="w-6 h-6" /> CURRENT COMPLAINT
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <h3 className="text-2xl font-bold text-slate-900 mb-4">{chiefComplaint || "Not provided"}</h3>
              {richPatient?.hpi && richPatient.hpi.length > 0 && (
                <ul className="space-y-2 mt-4">
                  {richPatient.hpi.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-medical-400 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Clinical history */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4 bg-slate-50/50">
              <div>
                <CardTitle className="text-xl">CLINICAL HISTORY</CardTitle>
                <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                  <Info className="w-4 h-4" /> Review and verify before clinical use.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={handleEditToggle}
                className={isEditing ? "bg-medical-100 text-medical-700 border-medical-200" : ""}
              >
                {isEditing ? <><Save className="w-4 h-4 mr-2" />Save</> : <><Edit3 className="w-4 h-4 mr-2" />Edit</>}
              </Button>
            </CardHeader>
            <CardContent className="pt-6 space-y-8">
              {/* Past Medical History */}
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Past Medical History</h4>
                  <Badge variant="outline" className="text-[10px] text-slate-500">Source: Patient & Records</Badge>
                </div>
                {isEditing ? (
                  <textarea
                    className="w-full border border-medical-300 rounded-lg p-3 min-h-[120px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-medical-500"
                    value={localPmh ?? pmh ?? ""}
                    onChange={e => setLocalPmh(e.target.value)}
                  />
                ) : (
                  <ul className="space-y-2">
                    {(localPmh ?? pmh ?? "").split("\n").filter(Boolean).map((line, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-800 text-lg">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                        {line}
                      </li>
                    ))}
                    {!(localPmh ?? pmh) && <li className="text-slate-400 italic">None reported</li>}
                  </ul>
                )}
              </div>

              {/* Family History */}
              {richPatient?.familyHistory && (
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3 mb-3">
                    <Users className="w-4 h-4 text-slate-400" />
                    <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Family History</h4>
                  </div>
                  <ul className="space-y-1">
                    {richPatient.familyHistory.split("\n").filter(Boolean).map((line, i) => (
                      <li key={i} className="text-slate-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />{line}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Personal History */}
              {richPatient?.personalHistory && (
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3 mb-3">
                    <BookOpen className="w-4 h-4 text-slate-400" />
                    <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Personal History</h4>
                  </div>
                  <p className="text-slate-700">{richPatient.personalHistory}</p>
                </div>
              )}

              {/* ROS */}
              {richPatient?.rosPositive && richPatient.rosPositive.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3 mb-3">
                    <Heart className="w-4 h-4 text-slate-400" />
                    <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Review of Systems (Positive)</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {richPatient.rosPositive.map((s, i) => (
                      <span key={i} className="bg-slate-100 text-slate-700 text-sm font-medium px-3 py-1 rounded-full border border-slate-200">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <Button variant="ghost" onClick={() => setShowRawResponses(!showRawResponses)} className="text-medical-600">
                  {showRawResponses ? "Hide Patient Responses" : "View Patient Responses"}
                </Button>
              </div>
              {showRawResponses && (
                <div className="bg-slate-900 text-slate-300 p-4 rounded-xl font-mono text-sm space-y-2">
                  <p><strong className="text-white">Chief complaint:</strong> {chiefComplaint}</p>
                  <p><strong className="text-white">Past history:</strong> {pmh || "Not provided"}</p>
                  <p><strong className="text-white">Family history:</strong> {richPatient?.familyHistory || "Not provided"}</p>
                  <p><strong className="text-white">Personal history:</strong> {richPatient?.personalHistory || "Not provided"}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AYUSH section — only if consultation type is AYUSH */}
          {richPatient?.ayushData && (
            <Card className="shadow-sm border-green-200 border-t-4 border-t-green-600">
              <CardHeader className="pb-4 bg-green-50/50">
                <CardTitle className="text-xl flex items-center gap-2 text-green-900">
                  <Leaf className="w-6 h-6" /> AYUSH CASE-TAKING
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries({
                    "Prakriti": richPatient.ayushData.prakriti,
                    "Vikriti": richPatient.ayushData.vikriti,
                    "Sara": richPatient.ayushData.sara,
                    "Samhanana": richPatient.ayushData.samhanana,
                    "Pramana": richPatient.ayushData.pramana,
                    "Satmya": richPatient.ayushData.satmya,
                    "Sattva": richPatient.ayushData.sattva,
                    "Ahara Shakti": richPatient.ayushData.aharaShakti,
                    "Vyayama Shakti": richPatient.ayushData.vyayamaShakti,
                    "Vaya": richPatient.ayushData.vaya,
                  }).map(([key, val]) => (
                    <div key={key} className="bg-green-50 border border-green-100 rounded-xl p-3">
                      <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-1">{key}</p>
                      <p className="text-slate-800 font-medium text-sm">{val}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Ahara-Vihara</p>
                  <p className="text-slate-700 text-sm">{richPatient.ayushData.aharaVihara}</p>
                </div>
                <p className="mt-4 text-xs text-slate-400 italic">AYUSH data is self-reported by patient. Clinical interpretation is the responsibility of the treating physician.</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* RIGHT: Sidebar */}
        <div className="space-y-6">

          {/* Completeness */}
          <Card className="shadow-sm border-slate-200 overflow-hidden">
            <div className="h-2 w-full bg-slate-100 flex">
              <div className="bg-medical-500 h-full transition-all" style={{ width: `${completeness}%` }} />
            </div>
            <CardContent className="pt-6">
              <div className="flex justify-between items-end mb-4">
                <h4 className="text-sm font-bold text-slate-500 uppercase">Information Collected</h4>
                <span className="text-2xl font-bold text-medical-700">{completeness}%</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-1 text-success-700"><CheckCircle className="w-3.5 h-3.5" /> Chief Complaint</div>
                <div className="flex items-center gap-1 text-success-700"><CheckCircle className="w-3.5 h-3.5" /> Past History</div>
                <div className={`flex items-center gap-1 ${(medications?.length ?? 0) > 0 ? "text-success-700" : "text-warning-600"}`}>
                  {(medications?.length ?? 0) > 0 ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />} Medications
                </div>
                <div className={`flex items-center gap-1 ${(allergies?.length ?? 0) > 0 ? "text-success-700" : "text-warning-600"}`}>
                  {(allergies?.length ?? 0) > 0 ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />} Allergies
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Medications */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="pb-3 border-b border-slate-50 bg-slate-50/50">
              <CardTitle className="text-lg flex items-center gap-2"><Pill className="w-5 h-5 text-slate-500" /> CURRENT MEDICATIONS</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {(medications?.length ?? 0) > 0 ? medications!.map((m, i) => (
                <div key={i} className="border border-slate-100 rounded-xl p-3 bg-white">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-slate-900">{m.name}</span>
                    <Badge variant="outline" className="text-[10px]">Source: {m.source}</Badge>
                  </div>
                  <p className="text-slate-600 mt-0.5 text-sm">{m.details}</p>
                </div>
              )) : (
                <p className="text-slate-400 italic text-sm">No medications recorded.</p>
              )}
            </CardContent>
          </Card>

          {/* Allergies */}
          <Card className="shadow-sm border-red-100">
            <CardHeader className="pb-3 border-b border-red-50 bg-red-50/30">
              <CardTitle className="text-lg flex items-center gap-2 text-red-800"><AlertTriangle className="w-5 h-5" /> ALLERGIES</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2">
              {(allergies?.length ?? 0) > 0 ? allergies!.map((a, i) => (
                <div key={i} className="flex justify-between items-center bg-white border border-red-100 p-3 rounded-xl">
                  <span className="font-bold text-red-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500" />{a.name}
                  </span>
                  <Badge variant="outline" className="text-[10px] border-red-200 text-red-500">Source: {a.source}</Badge>
                </div>
              )) : (
                <p className="text-slate-400 italic text-sm">No known allergies.</p>
              )}
            </CardContent>
          </Card>

          {/* Previous records */}
          {documents.length > 0 && (
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="pb-3 border-b border-slate-50 bg-slate-50/50">
                <CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-slate-500" /> UPLOADED RECORDS</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                {documents.map((doc, i) => (
                  <div key={i} className="border border-slate-100 rounded-xl p-3 bg-white">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-slate-900">{doc.type}</span>
                      <span className="text-xs text-slate-400">{doc.date}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Fixed bottom action bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-40">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col">
            {verificationStatus === "DRAFT" ? (
              <>
                <span className="text-slate-500 font-bold uppercase text-xs tracking-wider">Status</span>
                <span className="text-slate-900 font-semibold">Draft — Awaiting doctor review</span>
              </>
            ) : (
              <>
                <span className="text-success-600 font-bold uppercase text-xs tracking-wider flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Verified
                </span>
                <span className="text-slate-900 font-semibold">{verifiedBy} · {verifiedAt}</span>
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            {missingInfoError && (
              <span className="text-red-600 text-sm font-bold animate-in fade-in">
                Some information is still missing. Please review before verification.
              </span>
            )}
            
            {pCase?.status === "COMPLETED" ? (
              <div className="flex items-center gap-2 text-success-700 font-bold bg-success-50 px-8 py-3 rounded-xl border border-success-200 shadow-sm">
                 <CheckCircle className="w-5 h-5" /> ✓ Completed
              </div>
            ) : verificationStatus === "DRAFT" ? (
              <Button size="lg" className="w-full sm:w-auto px-12 bg-medical-700 hover:bg-medical-800 text-lg h-14" onClick={handleVerifyClick}>
                Verify Case
              </Button>
            ) : (
              <Button size="lg" className="w-full sm:w-auto px-12 bg-success-600 hover:bg-success-700 text-lg h-14 shadow-lg" onClick={handleStartConsultation}>
                Start Consultation <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Verification Confirmation Modal */}
      {showConfirmVerify && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-in zoom-in-95">
            <div className="w-12 h-12 bg-medical-100 rounded-full flex items-center justify-center mb-6">
              <CheckCircle className="w-6 h-6 text-medical-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Verify Patient Case?</h2>
            <p className="text-slate-600 mb-8">Please confirm that you have reviewed the patient's submitted information.</p>
            <div className="flex gap-4">
              <Button variant="outline" className="flex-1 py-5" onClick={() => setShowConfirmVerify(false)}>
                Cancel
              </Button>
              <Button className="flex-1 py-5 bg-medical-700 hover:bg-medical-800" onClick={handleConfirmVerify}>
                Confirm & Verify
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
