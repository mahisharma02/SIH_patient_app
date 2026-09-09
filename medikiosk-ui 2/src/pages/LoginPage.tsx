import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { User, Stethoscope, ArrowRight, ArrowLeft, Eye, EyeOff, ShieldCheck, Activity, Lock } from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardContent } from "../components/ui/Card"
import { useAuth } from "../context/AuthContext"
import { useSession } from "../context/SessionContext"
import { supabase } from "../services/supabase"
import { mockPatientList } from "../data/patients"
import { mockDoctorList } from "../data/doctors"

type Screen = "ROLE" | "PATIENT_LOGIN" | "DOCTOR_LOGIN"

export function LoginPage() {
  const navigate = useNavigate()
  const { loginAsPatient, loginAsDoctor } = useAuth()
  const { setPatient } = useSession()
  const [screen, setScreen] = useState<Screen>("ROLE")

  // Patient login state
  const [patientId, setPatientId] = useState("")
  const [patientError, setPatientError] = useState("")
  const [foundPatient, setFoundPatient] = useState<any | null>(null)

  // Doctor login state
  const [doctorId, setDoctorId] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [doctorError, setDoctorError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // ── Patient lookup ──────────────────────────────────────────────
  const lookupPatient = async () => {
    setPatientError("")
    setIsLoading(true)
    const query = patientId.trim()

    // 1. Try Supabase lookup
    try {
      const { data } = await supabase
        .from('patients')
        .select('*')
        .or(`name.ilike.%${query}%,id.ilike.%${query}%`)
        .limit(1)
        .maybeSingle()

      if (data) {
        setFoundPatient(data)
        setIsLoading(false)
        return
      }
    } catch (err) {
      console.warn("Supabase patient lookup failed, trying local mock list:", err)
    }

    // 2. Fallback to mockPatientList
    const qLower = query.toLowerCase()
    const mockMatch = mockPatientList.find(p =>
      p.id.toLowerCase() === qLower ||
      p.name.toLowerCase().includes(qLower)
    )

    if (mockMatch) {
      setFoundPatient({
        id: mockMatch.id,
        name: mockMatch.name,
        age: mockMatch.age,
        gender: mockMatch.gender,
        redFlags: mockMatch.redFlags || [],
      })
    } else {
      setFoundPatient(null)
      setPatientError(`No patient found matching "${query}". Try demo patients like "Aarav Mehta", "Rahul Sharma", "Priya Nair", or "MK-1001".`)
    }
    setIsLoading(false)
  }

  const confirmPatient = () => {
    if (!foundPatient) return
    loginAsPatient(foundPatient.id, foundPatient.name)
    setPatient({
      id: foundPatient.id,
      name: foundPatient.name,
      age: foundPatient.age || 40,
      gender: foundPatient.gender || "Unknown",
      redFlags: foundPatient.redFlags || [],
    })
    navigate("/patient/home")
  }

  // ── Doctor login ────────────────────────────────────────────────
  const handleDoctorLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setDoctorError("")
    setIsLoading(true)
    const query = doctorId.trim()
    
    // 1. Try Supabase lookup
    try {
      const { data } = await supabase
        .from('doctors')
        .select('*')
        .or(`email.ilike.%${query}%,id.ilike.%${query}%,name.ilike.%${query}%`)
        .limit(1)
        .maybeSingle()

      if (data) {
        loginAsDoctor({
          id: data.id,
          name: data.name,
          specialisation: data.specialty || data.specialisation || 'General Medicine',
          role: data.role || 'specialist',
          department: data.department || 'General Medicine',
          availability: 'Available',
          qualification: data.qualification || 'MD',
          experience: data.experience || '10 years',
          languages: data.languages || ['English', 'Hindi'],
          consultationStatus: 'active',
          bio: data.bio || 'Consulting doctor'
        })
        navigate("/doctor/patients")
        setIsLoading(false)
        return
      }
    } catch (err) {
      console.warn("Supabase doctor lookup failed, checking local mock doctors:", err)
    }

    // 2. Fallback to mockDoctorList
    const qLower = query.toLowerCase()
    const mockDoc = mockDoctorList.find(d =>
      d.id.toLowerCase() === qLower ||
      d.name.toLowerCase().includes(qLower) ||
      (d as any).email?.toLowerCase() === qLower ||
      (d.id === "DOC-001" && (qLower.includes("sarah") || qLower.includes("ananya"))) ||
      (d.id === "DOC-002" && (qLower.includes("michael") || qLower.includes("vikram"))) ||
      qLower.includes("doc-")
    )

    if (mockDoc) {
      loginAsDoctor({
        id: mockDoc.id,
        name: mockDoc.name,
        specialisation: mockDoc.specialisation,
        role: mockDoc.role,
        department: mockDoc.department,
        availability: mockDoc.availability,
        qualification: mockDoc.qualification,
        experience: mockDoc.experience,
        languages: mockDoc.languages,
        consultationStatus: mockDoc.consultationStatus,
        bio: mockDoc.bio
      })
      navigate("/doctor/patients")
    } else {
      setDoctorError("Invalid Doctor Email or ID. Try demo credentials like 'sarah.jenkins@hospital.com', 'DOC-001', or 'Dr. Ananya Sharma'.")
    }
    setIsLoading(false)
  }

  // ══════════════════════════════════════════════════════════════════
  // ROLE SELECTION
  // ══════════════════════════════════════════════════════════════════
  if (screen === "ROLE") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-medical-50 flex flex-col items-center justify-center px-4 py-12">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-12">
          <div className="w-12 h-12 bg-medical-700 rounded-2xl flex items-center justify-center">
            <Activity className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-medical-950 tracking-tight">MediKiosk</h1>
            <p className="text-sm text-slate-500 font-medium">Clinical Pre-Consultation System</p>
          </div>
        </div>

        <div className="w-full max-w-2xl">
          <div className="text-center mb-10">
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">Welcome</h2>
            <p className="text-xl text-slate-500 mt-3">How would you like to continue?</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {/* Patient Card */}
            <button
              className="group text-left focus:outline-none focus:ring-4 focus:ring-medical-200 rounded-3xl"
              onClick={() => setScreen("PATIENT_LOGIN")}
            >
              <div className="h-full bg-white border-2 border-slate-200 rounded-3xl p-8 flex flex-col items-center text-center gap-6 shadow-sm hover:border-medical-500 hover:shadow-xl transition-all cursor-pointer group-hover:bg-medical-50/30">
                <div className="w-24 h-24 bg-medical-50 group-hover:bg-medical-100 rounded-full flex items-center justify-center text-medical-700 transition-colors shadow-inner">
                  <User className="w-12 h-12" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate-900">Patient</h3>
                  <p className="text-slate-500 text-lg leading-relaxed">I'm here for my consultation</p>
                </div>
                <div className="mt-auto w-full">
                  <span className="inline-flex items-center justify-center w-full gap-2 bg-medical-700 group-hover:bg-medical-800 text-white font-bold text-lg py-4 rounded-2xl transition-colors">
                    Continue as Patient <ArrowRight className="w-5 h-5" />
                  </span>
                </div>
              </div>
            </button>

            {/* Doctor Card */}
            <button
              className="group text-left focus:outline-none focus:ring-4 focus:ring-slate-200 rounded-3xl"
              onClick={() => setScreen("DOCTOR_LOGIN")}
            >
              <div className="h-full bg-white border-2 border-slate-200 rounded-3xl p-8 flex flex-col items-center text-center gap-6 shadow-sm hover:border-slate-500 hover:shadow-xl transition-all cursor-pointer group-hover:bg-slate-50">
                <div className="w-24 h-24 bg-slate-50 group-hover:bg-slate-100 rounded-full flex items-center justify-center text-slate-700 transition-colors shadow-inner">
                  <Stethoscope className="w-12 h-12" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate-900">Doctor</h3>
                  <p className="text-slate-500 text-lg leading-relaxed">I'm a healthcare professional</p>
                </div>
                <div className="mt-auto w-full">
                  <span className="inline-flex items-center justify-center w-full gap-2 bg-slate-800 group-hover:bg-slate-900 text-white font-bold text-lg py-4 rounded-2xl transition-colors">
                    Continue as Doctor <ArrowRight className="w-5 h-5" />
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* Security notice */}
          <div className="flex items-center justify-center gap-2 mt-10 text-slate-400">
            <Lock className="w-4 h-4" />
            <span className="text-sm font-medium">Your information is protected</span>
          </div>
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════
  // PATIENT LOGIN
  // ══════════════════════════════════════════════════════════════════
  if (screen === "PATIENT_LOGIN") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-medical-50 flex flex-col items-center justify-center px-4 py-12">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-medical-700 rounded-xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-extrabold text-medical-950 tracking-tight">MediKiosk</span>
        </div>

        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-medical-100 rounded-full flex items-center justify-center mx-auto mb-4 text-medical-700">
              <User className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900">Patient Login</h2>
            <p className="text-slate-500 mt-2 text-lg">Enter your Patient ID to continue.</p>
          </div>

          <Card className="border-slate-200 shadow-lg">
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-500 uppercase tracking-widest block">Patient Name</label>
                <input
                  type="text"
                  value={patientId}
                  onChange={e => { setPatientId(e.target.value); setFoundPatient(null); setPatientError("") }}
                  onKeyDown={e => e.key === "Enter" && lookupPatient()}
                  placeholder="e.g. John Doe"
                  className="w-full border-2 border-slate-300 rounded-2xl px-5 py-4 text-xl font-mono focus:outline-none focus:border-medical-500 focus:ring-2 focus:ring-medical-100 bg-white text-slate-900"
                />
                {patientError && (
                  <p className="text-red-500 text-sm font-medium">{patientError}</p>
                )}
              </div>

              {!foundPatient && (
                <Button
                  className="w-full py-5 text-xl bg-medical-700 hover:bg-medical-800 disabled:opacity-40"
                  disabled={!patientId.trim() || isLoading}
                  onClick={lookupPatient}
                >
                  {isLoading ? 'Searching...' : 'Find Patient'}
                </Button>
              )}

              {foundPatient && (
                <div className="space-y-4 animate-in zoom-in-95 duration-200">
                  <div className="bg-success-50 border border-success-200 rounded-2xl p-5 space-y-1">
                    <p className="text-xs font-bold text-success-700 uppercase tracking-wider">Patient Found</p>
                    <p className="text-2xl font-bold text-slate-900">{foundPatient.name}</p>
                    <p className="text-slate-600 text-lg">{foundPatient.age} years · {foundPatient.gender}</p>
                    <p className="text-slate-400 text-sm font-mono">ID: {foundPatient.id}</p>
                  </div>
                  <p className="text-center text-lg font-semibold text-slate-700">Is this you?</p>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1 py-5 text-lg border-slate-300"
                      onClick={() => { setFoundPatient(null); setPatientId("") }}
                    >
                      Not Me
                    </Button>
                    <Button
                      className="flex-1 py-5 text-xl bg-medical-700 hover:bg-medical-800"
                      onClick={confirmPatient}
                    >
                      Yes, Continue <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="pt-2 text-center space-y-2">
                <p className="text-slate-500 text-sm">New patient?</p>
                <button
                  className="text-medical-600 font-bold hover:underline text-sm"
                  onClick={() => navigate("/patient/identify")}
                >
                  Register as new patient →
                </button>
                <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Demo Patients</p>
                  <div className="flex flex-wrap gap-2 justify-center mt-2">
                    {["Aarav Mehta", "Rahul Sharma", "Priya Nair", "MK-1001"].map(id => (
                      <button
                        key={id}
                        onClick={() => { setPatientId(id); setFoundPatient(null); setPatientError("") }}
                        className="text-sm font-mono px-3 py-1.5 rounded border transition-colors bg-white border-slate-200 text-slate-600 hover:border-medical-400 hover:text-medical-700"
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <button
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 font-semibold mx-auto"
            onClick={() => setScreen("ROLE")}
          >
            <ArrowLeft className="w-4 h-4" /> Back to role selection
          </button>
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════
  // DOCTOR LOGIN
  // ══════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center px-4 py-12">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <span className="text-2xl font-extrabold text-white tracking-tight">MediKiosk</span>
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 text-white">
            <Stethoscope className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-white">Doctor Login</h2>
          <p className="text-slate-400 mt-2 text-lg">Enter your credentials to access the Doctor Portal.</p>
        </div>

        <form onSubmit={handleDoctorLogin} className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6 backdrop-blur-sm">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Doctor Email or ID</label>
            <input
              type="text"
              value={doctorId}
              onChange={e => { setDoctorId(e.target.value); setDoctorError("") }}
              placeholder="e.g. sarah.jenkins@hospital.com or DOC-001"
              autoComplete="username"
              className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-xl font-mono text-white placeholder-slate-500 focus:outline-none focus:border-medical-400 focus:ring-2 focus:ring-medical-400/30"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => { setPassword(e.target.value); setDoctorError("") }}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full bg-white/10 border border-white/20 rounded-2xl px-5 py-4 text-xl text-white placeholder-slate-500 focus:outline-none focus:border-medical-400 focus:ring-2 focus:ring-medical-400/30 pr-14"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {doctorError && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
              <p className="text-red-300 text-sm font-medium">{doctorError}</p>
            </div>
          )}

          {/* Demo credentials hint */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3">Demo Doctors (Click to auto-fill)</p>
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => { setDoctorId("DOC-001"); setPassword("demo123"); setDoctorError("") }}
                    className="text-left"
                  >
                    <span className="font-mono text-slate-300 text-sm hover:text-white transition-colors">
                      DOC-001 (or sarah.jenkins@hospital.com)
                    </span>
                  </button>
                  <span className="text-slate-400 text-xs">Dr. Ananya Sharma</span>
                </div>
                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => { setDoctorId("DOC-002"); setPassword("demo123"); setDoctorError("") }}
                    className="text-left"
                  >
                    <span className="font-mono text-slate-300 text-sm hover:text-white transition-colors">
                      DOC-002
                    </span>
                  </button>
                  <span className="text-slate-400 text-xs">Dr. Vikram Rao</span>
                </div>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full py-5 text-xl bg-medical-600 hover:bg-medical-700 disabled:opacity-40 rounded-2xl"
            disabled={!doctorId.trim() || isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'} <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </form>

        <div className="flex items-center justify-center gap-2 text-slate-400">
          <ShieldCheck className="w-4 h-4" />
          <span className="text-sm">For authorised healthcare professionals only</span>
        </div>

        <button
          className="flex items-center gap-2 text-slate-400 hover:text-white font-semibold mx-auto transition-colors"
          onClick={() => setScreen("ROLE")}
        >
          <ArrowLeft className="w-4 h-4" /> Back to role selection
        </button>
      </div>
    </div>
  )
}
