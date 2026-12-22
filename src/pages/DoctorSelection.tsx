import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSession } from "../context/SessionContext"
import { mockDoctorList, type MockDoctor } from "../data/doctors"
import { Globe, Leaf, Activity, ChevronRight, X } from "lucide-react"
import { Card, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Badge } from "../components/ui/Badge"
import { DoctorProfileCard } from "./DoctorProfile"

export function DoctorSelection() {
  const navigate = useNavigate()
  const { state, setSelectedDoctor } = useSession()
  const [selectedDoc, setSelectedDoc] = useState<MockDoctor | null>(null)
  const [showProfile, setShowProfile] = useState(false)

  // Filter doctors by the chosen consultation type
  const availableDoctors = mockDoctorList.filter(d =>
    state.consultationType && d.consultationTypes.includes(state.consultationType)
  )

  const handleConfirm = () => {
    if (selectedDoc) {
      setSelectedDoctor(selectedDoc.id, selectedDoc.name, selectedDoc.specialisation)
      navigate("/patient/consent")
    }
  }

  const handleViewProfile = (doc: MockDoctor) => {
    setSelectedDoc(doc)
    setShowProfile(true)
  }

  // If no type selected, redirect back
  if (!state.consultationType) {
    navigate("/patient/select-type", { replace: true })
    return null
  }

  const isAYUSH = state.consultationType === "AYUSH"

  return (
    <div className="max-w-4xl mx-auto py-8 relative">
      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-medical-950 mb-2">Choose your doctor</h2>
        <p className="text-lg text-slate-600">Select the healthcare professional you want to consult.</p>
        <div className="mt-4">
          <Badge variant="outline" className={`text-sm border ${isAYUSH ? "bg-green-50 text-green-800 border-green-200" : "bg-medical-50 text-medical-800 border-medical-200"}`}>
            Filtered for: {isAYUSH ? "AYUSH / Ayurveda" : "General Clinical"}
          </Badge>
        </div>
      </div>

      <div className="space-y-4">
        {availableDoctors.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            No doctors available for this consultation type.
          </div>
        ) : (
          availableDoctors.map(doc => {
            const isAvailable = doc.availability === "Available"
            const docIsAYUSH = doc.consultationTypes.includes("AYUSH")

            return (
              <Card key={doc.id} className={`border-slate-200 shadow-sm overflow-hidden transition-all hover:shadow-md ${isAvailable ? "cursor-pointer" : "opacity-75"}`}>
                <CardContent className="p-0">
                  <div className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    {/* Avatar + info */}
                    <div className="flex gap-4 items-start">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 text-xl font-bold ${
                        docIsAYUSH ? "bg-green-100 text-green-700" : "bg-medical-100 text-medical-700"
                      }`}>
                        {doc.name.split(" ").pop()?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-0.5">{doc.name}</h3>
                        <p className={`font-semibold text-sm mb-2 ${docIsAYUSH ? "text-green-700" : "text-medical-700"}`}>
                          {doc.role} · {doc.specialisation}
                        </p>

                        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-500">
                          <span className="flex items-center gap-1.5">
                            {docIsAYUSH ? <Leaf className="w-3.5 h-3.5 text-green-500" /> : <Activity className="w-3.5 h-3.5 text-medical-500" />}
                            {doc.experience} experience
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-slate-400" />
                            {doc.languages.join(", ")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right side: status + buttons */}
                    <div className="flex flex-col items-end gap-3 min-w-[160px]">
                      <div className={`flex items-center gap-2 text-sm font-bold ${
                        isAvailable ? "text-success-600" :
                        doc.availability === "Busy" ? "text-amber-600" : "text-slate-500"
                      }`}>
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          isAvailable ? "bg-success-500 animate-pulse" :
                          doc.availability === "Busy" ? "bg-amber-400" : "bg-slate-400"
                        }`} />
                        {isAvailable ? "Available" : doc.availability}
                      </div>
                      <p className="text-xs text-slate-400">{doc.consultationStatus}</p>
                      <div className="flex gap-2 w-full">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleViewProfile(doc)}
                        >
                          View Profile
                        </Button>
                        <Button
                          size="sm"
                          className={`flex-1 ${isAvailable ? (docIsAYUSH ? "bg-green-700 hover:bg-green-800" : "bg-medical-700 hover:bg-medical-800") : "bg-slate-300 cursor-not-allowed"}`}
                          onClick={() => isAvailable && handleViewProfile(doc)}
                          disabled={!isAvailable}
                        >
                          Select <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Quick bio preview */}
                  <div className="px-6 pb-5 border-t border-slate-50 pt-3">
                    <p className="text-sm text-slate-500 line-clamp-2">{doc.bio}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Doctor Profile Modal */}
      {showProfile && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="relative w-full max-w-2xl my-4">
            <button
              onClick={() => { setShowProfile(false); setSelectedDoc(null) }}
              className="absolute -top-3 -right-3 z-10 w-9 h-9 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-500 hover:text-slate-800 border border-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <DoctorProfileCard
              doctor={selectedDoc}
              onConfirm={handleConfirm}
              onBack={() => { setShowProfile(false); setSelectedDoc(null) }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
