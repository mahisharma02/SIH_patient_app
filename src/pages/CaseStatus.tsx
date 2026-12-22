import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useCases } from "../context/CaseContext"
import { CheckCircle2, Clock, User, Activity, CheckCircle, FileText } from "lucide-react"
import { Card, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"

export function CaseStatus() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { getPatientCase } = useCases()
  
  const patientId = user?.role === "PATIENT" ? user.patientId : ""
  const activeCase = getPatientCase(patientId)

  if (!activeCase) {
    return (
      <div className="max-w-2xl mx-auto py-24 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">No Active Case Found</h2>
        <p className="text-slate-600 mb-8">You haven't submitted a case to a doctor yet.</p>
        <Button onClick={() => navigate("/patient/home")}>Return Home</Button>
      </div>
    )
  }

  const steps = [
    { id: 1, label: "Information submitted", status: "complete" },
    { id: 2, label: `Sent to ${activeCase.doctorName}`, status: "complete" },
    { 
      id: 3, 
      label: "Waiting for doctor review", 
      status: activeCase.status === "WAITING_FOR_DOCTOR" ? "current" : "complete" 
    },
    { 
      id: 4, 
      label: "Consultation in progress", 
      status: activeCase.status === "IN_REVIEW" || activeCase.status === "VERIFIED" || activeCase.status === "CONSULTATION_STARTED" ? "current" : 
              activeCase.status === "COMPLETED" ? "complete" : "upcoming" 
    },
    { 
      id: 5, 
      label: "Completed", 
      status: activeCase.status === "COMPLETED" ? "current" : "upcoming" 
    }
  ]

  return (
    <div className="max-w-3xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-8">
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-6 text-success-600">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-4xl font-extrabold text-medical-950 mb-4">
          {activeCase.status === "COMPLETED" ? "Consultation Completed" : "Case Submitted Successfully"}
        </h2>
        <p className="text-xl text-slate-600">
          {activeCase.status === "COMPLETED" ? `Your consultation with ${activeCase.doctorName} has been completed.` : `Your case has been sent to ${activeCase.doctorName}.`}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="border-2 border-slate-200 shadow-md">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Consultation Details</h3>
            
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="bg-medical-50 p-3 rounded-full text-medical-700 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Assigned Doctor</p>
                  <p className="font-bold text-slate-900 text-lg">{activeCase.doctorName}</p>
                  <p className="text-sm text-slate-500 font-medium mt-0.5">{activeCase.doctorSpecialization}</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="bg-medical-50 p-3 rounded-full text-medical-700 shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Type</p>
                  <p className="font-bold text-slate-900 text-lg">{activeCase.consultationType} Clinical</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="bg-medical-50 p-3 rounded-full text-medical-700 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Case ID</p>
                  <p className="font-mono text-slate-900 font-medium">{activeCase.id}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-slate-200 shadow-md">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">My Consultation Status</h3>
            
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[1.125rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-slate-200">
              {steps.map((step) => (
                <div key={step.id} className="relative flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 z-10 bg-white ${
                    step.status === "complete" ? "border-success-500 text-success-500" :
                    step.status === "current" ? "border-amber-500 text-amber-500" :
                    "border-slate-200 text-slate-300"
                  }`}>
                    {step.status === "complete" ? <CheckCircle className="w-5 h-5" /> : 
                     step.status === "current" ? <Clock className="w-5 h-5 animate-pulse" /> : 
                     <div className="w-2 h-2 rounded-full bg-slate-300" />}
                  </div>
                  <div className="flex-1">
                    <p className={`font-semibold ${
                      step.status === "complete" ? "text-slate-900" :
                      step.status === "current" ? "text-amber-700 text-lg" :
                      "text-slate-400"
                    }`}>
                      {step.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-12 text-center">
        <Button variant="outline" size="lg" onClick={() => navigate("/patient/home")}>
          Return to Dashboard
        </Button>
      </div>
    </div>
  )
}
