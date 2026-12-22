import { User } from "lucide-react"
import type { Patient } from "../../context/SessionContext"
import { Card, CardContent } from "../ui/Card"

interface Props {
  patient: Patient | null;
}

export function PatientProfile({ patient }: Props) {
  if (!patient) return null;

  return (
    <Card className="bg-medical-50/50 border-medical-100 shadow-sm w-full">
      <CardContent className="p-4 flex items-center gap-4">
        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-medical-600 shadow-sm shrink-0 border border-medical-100">
          <User className="w-6 h-6" />
        </div>
        <div className="flex-1 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h3 className="font-bold text-lg text-medical-950">{patient.name}</h3>
            <p className="text-sm font-medium text-slate-500">
              {patient.age} years • {patient.gender}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Patient ID</p>
            <p className="font-mono font-bold text-medical-800 bg-white px-2 py-1 rounded shadow-sm border border-slate-100 mt-1">
              {patient.id}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
