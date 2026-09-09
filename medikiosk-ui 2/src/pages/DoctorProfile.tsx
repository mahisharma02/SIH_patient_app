import { useNavigate } from "react-router-dom"
import { useSession } from "../context/SessionContext"
import { getDoctorById, type MockDoctor } from "../data/doctors"
import { User, Clock, Globe, Activity, Leaf, CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react"
import { Card, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Badge } from "../components/ui/Badge"

interface DoctorProfileProps {
  doctor: MockDoctor
  onConfirm?: () => void
  onBack?: () => void
  showActions?: boolean
}

export function DoctorProfileCard({ doctor, onConfirm, onBack, showActions = true }: DoctorProfileProps) {
  const isAvailable = doctor.availability === "Available"
  const isAYUSH = doctor.consultationTypes.includes("AYUSH")

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-8">
      <Card className="border-2 border-slate-200 shadow-lg overflow-hidden">
        {/* Doctor Header */}
        <div className={`p-8 ${isAYUSH ? "bg-green-50 border-b border-green-100" : "bg-medical-50 border-b border-medical-100"}`}>
          <div className="flex items-start gap-6">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center shrink-0 text-3xl font-bold ${
              isAYUSH ? "bg-green-100 text-green-700" : "bg-medical-100 text-medical-700"
            }`}>
              {doctor.name.split(" ").pop()?.charAt(0)}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-extrabold text-slate-900 mb-1">{doctor.name}</h2>
              <p className={`text-lg font-semibold mb-1 ${isAYUSH ? "text-green-700" : "text-medical-700"}`}>
                {doctor.role}
              </p>
              <p className="text-slate-600 text-sm mb-3">{doctor.department}</p>

              {/* Availability badge */}
              <div className={`inline-flex items-center gap-2 text-sm font-bold px-3 py-1.5 rounded-full ${
                isAvailable
                  ? "bg-success-100 text-success-700"
                  : doctor.availability === "Busy"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-slate-100 text-slate-500"
              }`}>
                <span className={`w-2.5 h-2.5 rounded-full ${
                  isAvailable ? "bg-success-500 animate-pulse" :
                  doctor.availability === "Busy" ? "bg-amber-400" : "bg-slate-400"
                }`} />
                {isAvailable ? "● Available" : doctor.availability}
                {" · "}
                {doctor.consultationStatus}
              </div>
            </div>
          </div>
        </div>

        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {/* Specialisation */}
            <div className="p-5 flex gap-4">
              <div className={`p-2.5 rounded-xl shrink-0 ${isAYUSH ? "bg-green-50 text-green-700" : "bg-medical-50 text-medical-700"}`}>
                {isAYUSH ? <Leaf className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Specialisation</p>
                <p className="font-semibold text-slate-900">{doctor.specialisation}</p>
                <p className="text-sm text-slate-500 mt-0.5">{doctor.qualification}</p>
              </div>
            </div>

            {/* Experience */}
            <div className="p-5 flex gap-4">
              <div className="p-2.5 rounded-xl shrink-0 bg-slate-100 text-slate-600">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Experience</p>
                <p className="font-semibold text-slate-900">{doctor.experience}</p>
              </div>
            </div>

            {/* Languages */}
            <div className="p-5 flex gap-4">
              <div className="p-2.5 rounded-xl shrink-0 bg-slate-100 text-slate-600">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Languages</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {doctor.languages.map(lang => (
                    <Badge key={lang} variant="outline" className="text-sm bg-white">
                      {lang}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Consultation type */}
            <div className="p-5 flex gap-4">
              <div className="p-2.5 rounded-xl shrink-0 bg-slate-100 text-slate-600">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Consultation</p>
                <p className="font-semibold text-slate-900">
                  {doctor.consultationTypes.map(t => t === "AYUSH" ? "AYUSH / Ayurveda" : "General Clinical").join(", ")}
                </p>
              </div>
            </div>

            {/* Bio */}
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">About</p>
              <p className="text-slate-700 leading-relaxed">{doctor.bio}</p>
            </div>
          </div>
        </CardContent>

        {/* Action buttons */}
        {showActions && (
          <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
            {onBack && (
              <Button variant="outline" className="w-full sm:w-auto" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to list
              </Button>
            )}
            <Button
              className={`flex-1 py-3 text-lg font-bold ${
                isAvailable
                  ? isAYUSH
                    ? "bg-green-700 hover:bg-green-800"
                    : "bg-medical-700 hover:bg-medical-800"
                  : "bg-slate-400 cursor-not-allowed"
              }`}
              onClick={onConfirm}
              disabled={!isAvailable}
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              {isAvailable ? `Select ${doctor.name.split(" ")[1]}` : "Not Available"}
              {isAvailable && <ArrowRight className="w-5 h-5 ml-2" />}
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}

// ── Standalone page wrapper (for /patient/doctor-profile/:id route if needed) ──
export function DoctorProfilePage() {
  const navigate = useNavigate()
  const { state, setSelectedDoctor } = useSession()
  const doctorId = state.selectedDoctorId

  if (!doctorId) {
    navigate("/patient/choose-doctor", { replace: true })
    return null
  }

  const doctor = getDoctorById(doctorId)
  if (!doctor) {
    navigate("/patient/choose-doctor", { replace: true })
    return null
  }

  const handleConfirm = () => {
    setSelectedDoctor(doctor.id, doctor.name, doctor.specialisation)
    navigate("/patient/consent")
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <DoctorProfileCard
        doctor={doctor}
        onConfirm={handleConfirm}
        onBack={() => navigate("/patient/choose-doctor")}
      />
    </div>
  )
}
