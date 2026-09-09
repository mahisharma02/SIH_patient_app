import { useNavigate } from "react-router-dom"
import { useSession } from "../context/SessionContext"
import { Activity, Leaf, ArrowRight } from "lucide-react"
import { Card, CardContent } from "../components/ui/Card"

export function SelectConsultationType() {
  const navigate = useNavigate()
  const { setConsultationType } = useSession()

  const handleSelect = (type: "General" | "AYUSH") => {
    setConsultationType(type)
    navigate("/patient/choose-doctor")
  }

  return (
    <div className="max-w-4xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-8">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-extrabold text-medical-950 mb-4">
          Select Consultation Type
        </h2>
        <p className="text-xl text-slate-600">
          What type of medical consultation are you seeking today?
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card
          className="border-2 border-slate-200 shadow-lg hover:border-medical-500 hover:shadow-xl transition-all cursor-pointer group"
          onClick={() => handleSelect("General")}
        >
          <CardContent className="p-10 flex flex-col items-center text-center gap-6">
            <div className="w-24 h-24 bg-medical-50 rounded-full flex items-center justify-center group-hover:bg-medical-600 group-hover:text-white transition-colors text-medical-700">
              <Activity className="w-12 h-12" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">General Clinical</h3>
              <p className="text-slate-600 text-lg">
                Standard medical consultation for general symptoms, illnesses, and injuries.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-medical-700 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
              Select General <ArrowRight className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card
          className="border-2 border-slate-200 shadow-lg hover:border-green-500 hover:shadow-xl transition-all cursor-pointer group"
          onClick={() => handleSelect("AYUSH")}
        >
          <CardContent className="p-10 flex flex-col items-center text-center gap-6">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-colors text-green-700">
              <Leaf className="w-12 h-12" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">AYUSH / Ayurveda</h3>
              <p className="text-slate-600 text-lg">
                Traditional Indian medicine consultation including Prakriti assessment.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-green-700 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
              Select AYUSH <ArrowRight className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
