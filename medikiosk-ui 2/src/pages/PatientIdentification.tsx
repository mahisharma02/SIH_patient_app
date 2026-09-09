import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  CreditCard, ScanLine, UserPlus, ArrowRight, ArrowLeft,
  Volume2, Lock, X, CheckCircle2, Camera, RefreshCw,
  User, Phone, Calendar
} from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardContent } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { useSession } from "../context/SessionContext"
import { useAuth } from "../context/AuthContext"
import { JourneyProgress } from "../components/shared/JourneyProgress"
import { supabase } from "../services/supabase"

// Mock demo patient
const DEMO_PATIENT = {
  id: "MK-0247",
  name: "Rahul Sharma",
  age: 42,
  gender: "Male",
  redFlags: [] as string[],
}

type Screen =
  | "SELECT"
  | "ABHA"
  | "AADHAAR"
  | "NEW_PATIENT"
  | "ABHA_FOUND"
  | "AADHAAR_FOUND"
  | "NEW_CREATED"

type ScanState = "IDLE" | "SCANNING" | "DONE"

export function PatientIdentification() {
  const navigate = useNavigate()
  const { setPatient, t } = useSession()
  const { loginAsPatient } = useAuth()

  const [screen, setScreen] = useState<Screen>("SELECT")
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [audioPlaying, setAudioPlaying] = useState(false)

  // ABHA state
  const [abhaInput, setAbhaInput] = useState("")
  const [abhaScan, setAbhaScan] = useState<ScanState>("IDLE")

  // Aadhaar state
  const [aadhaarInput, setAadhaarInput] = useState("")
  const [aadhaarName, setAadhaarName] = useState("")
  const [aadhaarDob, setAadhaarDob] = useState("")
  const [aadhaarGender, setAadhaarGender] = useState("")
  const [aadhaarScan, setAadhaarScan] = useState<ScanState>("IDLE")

  // New patient state
  const [newName, setNewName] = useState("")
  const [newDob, setNewDob] = useState("")
  const [newGender, setNewGender] = useState("")
  const [newMobile, setNewMobile] = useState("")
  const [newLang, setNewLang] = useState("English")
  const [newPatientId, setNewPatientId] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const playAudio = (text: string) => {
    setAudioPlaying(true)
    // Simulated TTS — reset after 2s
    setTimeout(() => setAudioPlaying(false), 2200)
    console.info("[Audio Simulation]", text)
  }

  // Simulate ABHA scan
  const simulateAbhaScan = () => {
    setAbhaScan("SCANNING")
    setTimeout(() => {
      setAbhaScan("DONE")
      setAbhaInput("12-3456-7890-1234")
    }, 2500)
  }

  // Simulate Aadhaar scan
  const simulateAadhaarScan = () => {
    setAadhaarScan("SCANNING")
    setTimeout(() => {
      setAadhaarScan("DONE")
      setAadhaarInput("XXXX XXXX 5678")
      setAadhaarName("Rahul Sharma")
      setAadhaarDob("12/08/1984")
      setAadhaarGender("Male")
    }, 2800)
  }

  // Confirm ABHA patient
  const confirmAbha = () => {
    loginAsPatient(DEMO_PATIENT.id, DEMO_PATIENT.name)
    setPatient(DEMO_PATIENT)
    navigate("/patient/consent")
  }

  // Confirm Aadhaar patient
  const confirmAadhaar = () => {
    const pId = "MK-" + Math.floor(1000 + Math.random() * 9000)
    const pName = aadhaarName || "Patient"
    loginAsPatient(pId, pName)
    setPatient({
      id: pId,
      name: pName,
      age: 42,
      gender: aadhaarGender || "Unknown",
      redFlags: [],
    })
    navigate("/patient/consent")
  }

  // Confirm new patient
  const confirmNew = async () => {
    setError("")
    if (!newName.trim()) {
      setError("Please enter your name.")
      return
    }
    if (!newDob) {
      setError("Please enter a valid date of birth.")
      return
    }
    if (!newGender) {
      setError("Please select your gender.")
      return
    }

    setIsSubmitting(true)
    
    try {
      const pId = "MK-" + Math.floor(1000 + Math.random() * 9000)
      const age = new Date().getFullYear() - parseInt(newDob.split("-")[0] || "0")
      
      // Save to existing Supabase architecture
      const { error: dbError } = await supabase.from('patients').insert([{
        id: pId,
        name: newName.trim(),
        age: age,
        gender: newGender
      }])

      if (dbError) {
        console.error("Supabase patient creation failed:", dbError)
        setError("Unable to create your patient profile. Please try again.")
        setIsSubmitting(false)
        return
      }

      setNewPatientId(pId)
      loginAsPatient(pId, newName.trim())
      setPatient({
        id: pId,
        name: newName.trim(),
        age: age,
        gender: newGender,
        redFlags: [],
      })
      setScreen("NEW_CREATED")
    } catch (err) {
      console.error("Registration error:", err)
      setError("Unable to create your patient profile. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── PRIVACY MODAL ─────────────────────────────────────────────
  const PrivacyModal = () => (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-medical-50 rounded-full flex items-center justify-center text-medical-700">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">{t("identifyPrivacyTitle")}</h2>
          </div>
          <button onClick={() => setPrivacyOpen(false)} className="p-2 rounded-full hover:bg-slate-100 transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>
        <p className="text-lg text-slate-700 leading-relaxed">{t("identifyPrivacyBody")}</p>
        <Button className="w-full mt-8 py-5 text-lg bg-medical-700 hover:bg-medical-800" onClick={() => setPrivacyOpen(false)}>
          Understood
        </Button>
      </div>
    </div>
  )

  // ── SCREEN HEADER (shared) ─────────────────────────────────────
  const ScreenHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
    <div className="text-center mb-8 space-y-3">
      <div className="flex items-center justify-center gap-3">
        <h1 className="text-4xl md:text-5xl font-extrabold text-medical-950 tracking-tight">{title}</h1>
      </div>
      {subtitle && <p className="text-xl text-slate-600">{subtitle}</p>}
    </div>
  )

  // ── SELECT SCREEN ──────────────────────────────────────────────
  const renderSelect = () => (
    <div className="max-w-3xl mx-auto space-y-10 animate-in fade-in">
      <ScreenHeader title={t("identifyHeading")} subtitle={t("identifySubtitle")} />

      {/* Audio button */}
      <div className="flex justify-center">
        <Button
          variant="outline"
          className={`rounded-full px-6 h-12 border-medical-200 text-medical-700 hover:bg-medical-50 gap-2 transition-all ${audioPlaying ? "bg-medical-50 ring-2 ring-medical-300" : ""}`}
          onClick={() => playAudio(t("identifyListenText"))}
        >
          <Volume2 className={`w-5 h-5 ${audioPlaying ? "text-medical-600 animate-pulse" : ""}`} />
          {audioPlaying ? "Playing..." : t("identifyListen")}
        </Button>
      </div>

      {/* Three option cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* ABHA */}
        <button
          className="group text-left w-full"
          onClick={() => setScreen("ABHA")}
        >
          <Card className="h-full border-2 border-slate-200 hover:border-medical-500 hover:shadow-xl transition-all cursor-pointer group-hover:bg-medical-50/30">
            <CardContent className="p-8 flex flex-col items-center text-center gap-5 h-full">
              <div className="w-20 h-20 bg-medical-50 group-hover:bg-medical-100 rounded-full flex items-center justify-center text-medical-700 transition-colors shadow-sm">
                <CreditCard className="w-10 h-10" />
              </div>
              <div className="space-y-2 flex-1">
                <h3 className="text-2xl font-bold text-slate-900">{t("identifyAbhaTitle")}</h3>
                <p className="text-slate-500 text-lg">{t("identifyAbhaDesc")}</p>
              </div>
              <div className="w-full pt-2 border-t border-slate-100">
                <span className="inline-flex items-center justify-center gap-2 text-medical-700 font-bold text-lg group-hover:gap-3 transition-all">
                  {t("identifyAbhaBtn")} <ArrowRight className="w-5 h-5" />
                </span>
              </div>
            </CardContent>
          </Card>
        </button>

        {/* Aadhaar */}
        <button
          className="group text-left w-full"
          onClick={() => setScreen("AADHAAR")}
        >
          <Card className="h-full border-2 border-slate-200 hover:border-medical-500 hover:shadow-xl transition-all cursor-pointer group-hover:bg-medical-50/30">
            <CardContent className="p-8 flex flex-col items-center text-center gap-5 h-full">
              <div className="w-20 h-20 bg-medical-50 group-hover:bg-medical-100 rounded-full flex items-center justify-center text-medical-700 transition-colors shadow-sm">
                <ScanLine className="w-10 h-10" />
              </div>
              <div className="space-y-2 flex-1">
                <h3 className="text-2xl font-bold text-slate-900">{t("identifyAadhaarTitle")}</h3>
                <p className="text-slate-500 text-lg">{t("identifyAadhaarDesc")}</p>
              </div>
              <div className="w-full pt-2 border-t border-slate-100">
                <span className="inline-flex items-center justify-center gap-2 text-medical-700 font-bold text-lg group-hover:gap-3 transition-all">
                  {t("identifyAadhaarBtn")} <ArrowRight className="w-5 h-5" />
                </span>
              </div>
            </CardContent>
          </Card>
        </button>

        {/* New Patient */}
        <button
          className="group text-left w-full"
          onClick={() => setScreen("NEW_PATIENT")}
        >
          <Card className="h-full border-2 border-slate-200 hover:border-medical-500 hover:shadow-xl transition-all cursor-pointer group-hover:bg-medical-50/30">
            <CardContent className="p-8 flex flex-col items-center text-center gap-5 h-full">
              <div className="w-20 h-20 bg-medical-50 group-hover:bg-medical-100 rounded-full flex items-center justify-center text-medical-700 transition-colors shadow-sm">
                <UserPlus className="w-10 h-10" />
              </div>
              <div className="space-y-2 flex-1">
                <h3 className="text-2xl font-bold text-slate-900">{t("identifyNewTitle")}</h3>
                <p className="text-slate-500 text-lg">{t("identifyNewDesc")}</p>
              </div>
              <div className="w-full pt-2 border-t border-slate-100">
                <span className="inline-flex items-center justify-center gap-2 text-medical-700 font-bold text-lg group-hover:gap-3 transition-all">
                  {t("identifyNewBtn")} <ArrowRight className="w-5 h-5" />
                </span>
              </div>
            </CardContent>
          </Card>
        </button>
      </div>

      {/* Privacy notice */}
      <div className="flex items-center justify-center gap-3 pt-2">
        <Lock className="w-4 h-4 text-slate-400 shrink-0" />
        <p className="text-slate-500 text-base">{t("identifyPrivacyNote")}</p>
        <button
          onClick={() => setPrivacyOpen(true)}
          className="text-medical-600 font-semibold hover:underline text-sm shrink-0"
        >
          🔒 Privacy
        </button>
      </div>
    </div>
  )

  // ── ABHA SCREEN ────────────────────────────────────────────────
  const renderAbha = () => (
    <div className="max-w-xl mx-auto space-y-8 animate-in slide-in-from-right-8">
      <ScreenHeader title="Enter your ABHA ID" subtitle="Your 14-digit Ayushman Bharat Health Account number." />

      <Card className="border-medical-200 shadow-lg">
        <CardContent className="p-8 space-y-8">

          {/* Manual input */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest block">ABHA Number</label>
            <input
              type="text"
              value={abhaInput}
              onChange={e => setAbhaInput(e.target.value)}
              placeholder="XX-XXXX-XXXX-XXXX"
              maxLength={19}
              className="w-full border-2 border-slate-300 rounded-2xl px-5 py-4 text-2xl font-mono tracking-widest focus:outline-none focus:border-medical-500 focus:ring-2 focus:ring-medical-100 text-slate-900 bg-white"
            />
          </div>

          {/* Scan section */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center">
              <span className="bg-white px-4 text-slate-500 font-semibold text-sm uppercase tracking-wider">Or</span>
            </div>
          </div>

          {/* Scan button / states */}
          {abhaScan === "IDLE" && (
            <Button
              variant="outline"
              size="lg"
              className="w-full py-6 text-xl border-2 border-slate-300 hover:border-medical-400 hover:bg-medical-50 gap-3"
              onClick={simulateAbhaScan}
            >
              <Camera className="w-6 h-6 text-medical-700" /> Scan ABHA Card
            </Button>
          )}

          {abhaScan === "SCANNING" && (
            <div className="flex flex-col items-center gap-4 py-6 animate-in fade-in">
              <div className="w-16 h-16 rounded-full border-4 border-medical-200 border-t-medical-600 animate-spin" />
              <p className="text-xl font-bold text-medical-700 animate-pulse">Scanning...</p>
              <p className="text-slate-500">Please hold your ABHA card steady.</p>
            </div>
          )}

          {abhaScan === "DONE" && (
            <div className="bg-success-50 border border-success-200 rounded-2xl p-5 animate-in zoom-in-95 space-y-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-7 h-7 text-success-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-success-700 uppercase tracking-wider">ABHA ID Detected</p>
                  <p className="text-xl font-mono font-bold text-slate-900">{abhaInput}</p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs text-slate-500 bg-white border-slate-200">
                Demo identification — for consultation use only
              </Badge>
            </div>
          )}

          {/* Demo patient found card */}
          {(abhaInput.length > 5 || abhaScan === "DONE") && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 animate-in fade-in space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient Found</p>
              <p className="text-2xl font-bold text-slate-900">{DEMO_PATIENT.name}</p>
              <p className="text-slate-600 text-lg">{DEMO_PATIENT.age} years · {DEMO_PATIENT.gender}</p>
              <p className="text-sm text-slate-400 font-medium">ID: {DEMO_PATIENT.id}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button
          variant="outline"
          size="lg"
          className="flex-none py-5 px-8 text-lg border-slate-300"
          onClick={() => { setScreen("SELECT"); setAbhaScan("IDLE"); setAbhaInput(""); }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" /> Back
        </Button>

        {abhaScan === "DONE" && (
          <Button variant="outline" size="lg" className="flex-none py-5 px-6 border-slate-300" onClick={() => { setAbhaScan("IDLE"); setAbhaInput(""); }}>
            <RefreshCw className="w-5 h-5 mr-2" /> Try Again
          </Button>
        )}

        <Button
          size="lg"
          className="flex-1 py-5 text-xl bg-medical-700 hover:bg-medical-800 disabled:opacity-50"
          disabled={!abhaInput}
          onClick={confirmAbha}
        >
          Continue <ArrowRight className="w-6 h-6 ml-2" />
        </Button>
      </div>
    </div>
  )

  // ── AADHAAR SCREEN ─────────────────────────────────────────────
  const renderAadhaar = () => (
    <div className="max-w-xl mx-auto space-y-8 animate-in slide-in-from-right-8">
      <ScreenHeader title="Enter your Aadhaar details" subtitle="Your Aadhaar information is used for identification only." />

      <Card className="border-medical-200 shadow-lg">
        <CardContent className="p-8 space-y-6">

          {/* Aadhaar number field */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest block">Aadhaar Number</label>
            <input
              type="text"
              value={aadhaarInput}
              onChange={e => setAadhaarInput(e.target.value)}
              placeholder="XXXX XXXX XXXX"
              maxLength={14}
              className="w-full border-2 border-slate-300 rounded-2xl px-5 py-4 text-2xl font-mono tracking-widest focus:outline-none focus:border-medical-500 focus:ring-2 focus:ring-medical-100 text-slate-900 bg-white"
            />
            <p className="text-xs text-slate-400">Only the last 4 digits will be displayed after entry.</p>
          </div>

          {/* Optional name/dob/gender — shown only if not scanned */}
          {aadhaarScan !== "DONE" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-bold text-slate-500 uppercase tracking-widest block mb-2">Full Name (optional)</label>
                <input
                  type="text"
                  value={aadhaarName}
                  onChange={e => setAadhaarName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-medical-500 bg-white"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-500 uppercase tracking-widest block mb-2">Date of Birth</label>
                <input
                  type="text"
                  value={aadhaarDob}
                  onChange={e => setAadhaarDob(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-medical-500 bg-white"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-500 uppercase tracking-widest block mb-2">Gender</label>
                <select
                  value={aadhaarGender}
                  onChange={e => setAadhaarGender(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-medical-500 bg-white"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center">
              <span className="bg-white px-4 text-slate-500 font-semibold text-sm uppercase tracking-wider">Or</span>
            </div>
          </div>

          {/* Scan Aadhaar */}
          {aadhaarScan === "IDLE" && (
            <Button
              variant="outline"
              size="lg"
              className="w-full py-6 text-xl border-2 border-slate-300 hover:border-medical-400 hover:bg-medical-50 gap-3"
              onClick={simulateAadhaarScan}
            >
              <Camera className="w-6 h-6 text-medical-700" /> Scan Aadhaar Card
            </Button>
          )}

          {aadhaarScan === "SCANNING" && (
            <div className="flex flex-col items-center gap-4 py-6 animate-in fade-in">
              <div className="w-16 h-16 rounded-full border-4 border-medical-200 border-t-medical-600 animate-spin" />
              <p className="text-xl font-bold text-medical-700 animate-pulse">Scanning Aadhaar...</p>
              <p className="text-slate-500">Please hold your Aadhaar card flat and steady.</p>
            </div>
          )}

          {aadhaarScan === "DONE" && (
            <div className="bg-success-50 border border-success-200 rounded-2xl p-5 animate-in zoom-in-95 space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-7 h-7 text-success-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-success-700 uppercase tracking-wider">Details Detected</p>
                  <Badge variant="outline" className="text-xs text-slate-500 bg-white border-slate-200 mt-1">
                    Demo identification — for consultation use only
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Name</p>
                  <p className="font-bold text-slate-900 text-base">{aadhaarName}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Aadhaar</p>
                  <p className="font-mono font-bold text-slate-900 text-base">{aadhaarInput}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Date of Birth</p>
                  <p className="font-bold text-slate-900 text-base">{aadhaarDob}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-1">Gender</p>
                  <p className="font-bold text-slate-900 text-base">{aadhaarGender}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button
          variant="outline"
          size="lg"
          className="flex-none py-5 px-8 text-lg border-slate-300"
          onClick={() => { setScreen("SELECT"); setAadhaarScan("IDLE"); setAadhaarInput(""); setAadhaarName(""); }}
        >
          <ArrowLeft className="w-5 h-5 mr-2" /> Back
        </Button>

        {aadhaarScan === "DONE" && (
          <Button variant="outline" size="lg" className="flex-none py-5 px-6 border-slate-300" onClick={() => { setAadhaarScan("IDLE"); setAadhaarInput(""); setAadhaarName(""); setAadhaarDob(""); setAadhaarGender(""); }}>
            <RefreshCw className="w-5 h-5 mr-2" /> Try Again
          </Button>
        )}

        <Button
          size="lg"
          className="flex-1 py-5 text-xl bg-medical-700 hover:bg-medical-800 disabled:opacity-50"
          disabled={!aadhaarInput}
          onClick={confirmAadhaar}
        >
          Continue <ArrowRight className="w-6 h-6 ml-2" />
        </Button>
      </div>
    </div>
  )

  // ── NEW PATIENT SCREEN ─────────────────────────────────────────
  const renderNewPatient = () => (
    <div className="max-w-xl mx-auto space-y-8 animate-in slide-in-from-left-8">
      <ScreenHeader title="Create your patient profile" subtitle="We'll use this to prepare your consultation." />

      <Card className="border-medical-200 shadow-lg">
        <CardContent className="p-8 space-y-6">

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <User className="w-4 h-4" /> Full Name *
            </label>
            <input
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full border-2 border-slate-300 rounded-2xl px-5 py-4 text-xl focus:outline-none focus:border-medical-500 focus:ring-2 focus:ring-medical-100 text-slate-900 bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Date of Birth *
              </label>
              <input
                type="date"
                value={newDob}
                onChange={e => setNewDob(e.target.value)}
                className="w-full border-2 border-slate-300 rounded-2xl px-4 py-4 text-lg focus:outline-none focus:border-medical-500 focus:ring-2 focus:ring-medical-100 bg-white text-slate-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-500 uppercase tracking-widest block">Gender *</label>
              <div className="grid grid-rows-3 gap-2">
                {["Male", "Female", "Other"].map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setNewGender(g)}
                    className={`w-full py-2.5 px-4 rounded-xl border-2 text-base font-semibold transition-all text-left ${
                      newGender === g
                        ? "bg-medical-50 border-medical-500 text-medical-900"
                        : "border-slate-200 text-slate-700 hover:border-slate-300 bg-white"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Phone className="w-4 h-4" /> Mobile Number (optional)
            </label>
            <input
              type="tel"
              value={newMobile}
              onChange={e => setNewMobile(e.target.value)}
              placeholder="+91 XXXXX XXXXX"
              className="w-full border border-slate-300 rounded-2xl px-5 py-4 text-xl focus:outline-none focus:border-medical-500 bg-white text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-500 uppercase tracking-widest block">Preferred Language</label>
            <div className="flex gap-3">
              {["English", "Hindi"].map(lang => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setNewLang(lang)}
                  className={`flex-1 py-3 rounded-xl border-2 text-lg font-semibold transition-all ${
                    newLang === lang
                      ? "bg-medical-50 border-medical-500 text-medical-900"
                      : "border-slate-200 text-slate-700 hover:border-slate-300 bg-white"
                  }`}
                >
                  {lang === "English" ? "🇬🇧 English" : "🇮🇳 हिंदी"}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 text-sm font-medium">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button
          variant="outline"
          size="lg"
          className="flex-none py-5 px-8 text-lg border-slate-300"
          onClick={() => setScreen("SELECT")}
        >
          <ArrowLeft className="w-5 h-5 mr-2" /> Back
        </Button>
        <Button
          size="lg"
          className="flex-1 py-5 text-xl bg-medical-700 hover:bg-medical-800 disabled:opacity-50"
          disabled={isSubmitting}
          onClick={confirmNew}
        >
          {isSubmitting ? "Registering..." : "Register"} <ArrowRight className="w-6 h-6 ml-2" />
        </Button>
      </div>
    </div>
  )

  // ── NEW PATIENT CREATED ────────────────────────────────────────
  const renderNewCreated = () => (
    <div className="max-w-xl mx-auto text-center py-12 space-y-8 animate-in fade-in slide-in-from-bottom-8">
      <div className="mx-auto w-24 h-24 bg-success-100 text-success-600 rounded-full flex items-center justify-center">
        <CheckCircle2 className="w-12 h-12" />
      </div>

      <div className="space-y-3">
        <h2 className="text-4xl font-bold text-medical-950">Registration Successful</h2>
        <p className="text-xl text-slate-600">Your MediKiosk Patient ID is: <span className="font-bold text-slate-900">{newPatientId}</span></p>
        <Badge variant="outline" className="text-sm text-slate-500 bg-white border-slate-200 mt-2">
          Profile created for this consultation
        </Badge>
      </div>

      <Card className="shadow-sm border-slate-200 text-left">
        <CardContent className="p-6 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient Name</p>
            <p className="font-bold text-slate-900 text-lg">{newName}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient ID</p>
            <p className="font-bold text-slate-900 text-lg">{newPatientId}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Date of Birth</p>
            <p className="font-bold text-slate-900 text-lg">{newDob}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gender</p>
            <p className="font-bold text-slate-900 text-lg">{newGender}</p>
          </div>
        </CardContent>
      </Card>

      <Button
        size="lg"
        className="w-full py-6 text-xl bg-medical-700 hover:bg-medical-800"
        onClick={() => navigate("/patient/home")}
      >
        Continue to Patient Portal <ArrowRight className="w-6 h-6 ml-2" />
      </Button>
    </div>
  )

  return (
    <div className="min-h-[80vh] py-8 px-4">
      <JourneyProgress currentStep={1} />

      <div className="mt-8">
        {screen === "SELECT" && renderSelect()}
        {screen === "ABHA" && renderAbha()}
        {screen === "AADHAAR" && renderAadhaar()}
        {screen === "NEW_PATIENT" && renderNewPatient()}
        {screen === "NEW_CREATED" && renderNewCreated()}
      </div>

      {privacyOpen && <PrivacyModal />}
    </div>
  )
}
