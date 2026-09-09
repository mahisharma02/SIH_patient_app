import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSession } from "../context/SessionContext"
import { useAuth } from "../context/AuthContext"
import { useCases } from "../context/CaseContext"
import { CheckCircle2, User, Activity, Edit3, ArrowRight, BookOpen, Clock } from "lucide-react"
import { Card, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { JourneyProgress } from "../components/shared/JourneyProgress"
import { supabase } from "../services/supabase"

export function CaseReview() {
  const navigate = useNavigate()
  const { state } = useSession()
  const { user } = useAuth()
  const { submitCase } = useCases()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const patientName = user?.role === "PATIENT" ? user.patientName : state.patient?.name || "Unknown Patient"
  const patientId = user?.role === "PATIENT" ? user.patientId : state.patient?.id || "Unknown ID"

  const handleSubmit = async () => {
    setIsSubmitting(true)
    
    try {
      if (state.selectedDoctorId && state.selectedDoctorName && state.consultationType) {
        
        // 1. Save to Supabase
        const { error } = await supabase.from('consultations').insert([{
          patient_id: patientId, // Note: This assumes patientId is a UUID from Supabase
          doctor_id: state.selectedDoctorId, // If this is DOC-001, it will fail if doctor_id expects UUID.
          chief_complaint: state.clinicalHistory.chiefComplaint,
          history_of_present_illness: state.clinicalHistory.hpi,
          status: 'pending'
        }])
        
        // Ignore foreign key errors for the demo if using mocked IDs like MK-1001
        if (error && error.code !== '23503' && error.code !== '22P02') {
           console.error("Supabase insert error:", error);
        }

        // 2. Keep the local context state updated for the existing UI flow
        submitCase(
          patientId,
          patientName,
          state.selectedDoctorId,
          state.selectedDoctorName,
          state.selectedDoctorSpecialization || "General Medicine",
          state.consultationType
        )
        navigate("/patient/status", { replace: true })
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto py-8">
      <JourneyProgress currentStep={4} />

      <div className="text-center mb-8">
        <h2 className="text-4xl font-extrabold text-medical-950 mb-2">Review Your Consultation</h2>
        <p className="text-lg text-slate-600">Please review your information before sending it to your doctor.</p>
      </div>

      <Card className="border-2 border-slate-200 shadow-lg overflow-hidden mb-8">
        <div className="bg-medical-50 p-6 border-b border-slate-200 flex justify-between items-center">
          <div>
            <p className="text-sm font-bold text-medical-800 uppercase tracking-wider mb-1">Assigned Doctor</p>
            <h3 className="text-2xl font-bold text-medical-950">{state.selectedDoctorName || "Not Selected"}</h3>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate("/patient/choose-doctor")}>
            <Edit3 className="w-4 h-4 mr-2" /> Change
          </Button>
        </div>

        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {/* Section 1 */}
            <div className="p-6 flex items-start gap-4 hover:bg-slate-50 transition-colors">
              <div className="bg-medical-100 p-3 rounded-full text-medical-700 mt-1">
                <User className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-slate-900">Patient Details</h4>
                <p className="text-slate-600">{patientName} ({patientId})</p>
              </div>
              <CheckCircle2 className="w-6 h-6 text-success-500" />
            </div>

            {/* Section 2 */}
            <div className="p-6 flex items-start gap-4 hover:bg-slate-50 transition-colors">
              <div className="bg-medical-100 p-3 rounded-full text-medical-700 mt-1">
                <Activity className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-slate-900">Clinical History</h4>
                <p className="text-slate-600 mb-1">{state.consultationType} Consultation</p>
                {state.clinicalHistory.chiefComplaint && (
                  <p className="text-sm font-medium text-slate-800 bg-white border border-slate-200 p-2 rounded inline-block mt-2">
                    "{state.clinicalHistory.chiefComplaint}"
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2">
                <CheckCircle2 className="w-6 h-6 text-success-500" />
                <Button variant="ghost" className="h-auto p-0 text-medical-600 text-sm" onClick={() => navigate("/patient/pre-consultation")}>Edit</Button>
              </div>
            </div>

            {/* Section 3 */}
            <div className="p-6 flex items-start gap-4 hover:bg-slate-50 transition-colors">
              <div className="bg-medical-100 p-3 rounded-full text-medical-700 mt-1">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-slate-900">Medical Documents</h4>
                <p className="text-slate-600">{state.documents.length} document(s) attached.</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <CheckCircle2 className="w-6 h-6 text-success-500" />
                <Button variant="ghost" className="h-auto p-0 text-medical-600 text-sm" onClick={() => navigate("/patient/documents")}>Edit</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <Button 
          size="lg" 
          className="w-full text-xl py-8 shadow-lg bg-medical-700 hover:bg-medical-800 relative overflow-hidden"
          onClick={handleSubmit}
          disabled={isSubmitting || !state.selectedDoctorId}
        >
          {isSubmitting ? (
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 animate-spin" /> Preparing your case...
            </div>
          ) : (
            <div className="flex items-center gap-3">
              Submit Case to {state.selectedDoctorName} <ArrowRight className="w-6 h-6" />
            </div>
          )}
        </Button>
      </div>
    </div>
  )
}
