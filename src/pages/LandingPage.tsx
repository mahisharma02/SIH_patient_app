import { ArrowRight, FileText, Activity, Mic, Users, CheckCircle, ShieldCheck, Stethoscope, ClipboardList, ArrowUpRight } from "lucide-react"
import { Button } from "../components/ui/Button"
import { Link } from "react-router-dom"
import { useSession } from "../context/SessionContext"

export function LandingPage() {
  const { t } = useSession();

  return (
    <div className="flex flex-col space-y-24 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="flex flex-col lg:flex-row items-center justify-between gap-16 pt-8 md:pt-16">
        <div className="flex-1 space-y-10 max-w-3xl">
          <div className="space-y-6">
            <h1 className="text-5xl lg:text-[4rem] font-extrabold text-medical-950 tracking-tight leading-[1.1]">
              AI-powered pre-consultation<br/>
              <span className="text-medical-600 block mt-2">for faster, better clinical history.</span>
            </h1>
            <p className="text-2xl text-slate-600 leading-relaxed max-w-2xl">
              Tell us your health history before you meet your doctor. 
              A simple, fast, and secure way to share your medical background.
            </p>
          </div>
          
          <Link to="/identify" className="inline-block w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto text-2xl px-12 h-16 rounded-2xl shadow-lg bg-medical-700 hover:bg-medical-800 transition-all">
              {t('startPreConsultation')}
              <ArrowRight className="ml-3 w-8 h-8" />
            </Button>
          </Link>
        </div>
        
        {/* Hero Visual */}
        <div className="hidden lg:flex flex-1 justify-end relative">
          <div className="w-[500px] h-[500px] bg-medical-100 rounded-full blur-3xl absolute opacity-60 -z-10 translate-x-10"></div>
          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-medical-50 relative flex flex-col items-center max-w-md w-full">
            <div className="bg-medical-50 w-full h-48 rounded-2xl mb-8 flex items-center justify-center relative overflow-hidden">
               <Stethoscope className="w-24 h-24 text-medical-500 absolute -bottom-4 -right-4 opacity-20" />
               <ClipboardList className="w-16 h-16 text-medical-600 relative z-10" />
            </div>
            <div className="w-full space-y-4">
               <div className="h-6 w-3/4 bg-slate-100 rounded-full"></div>
               <div className="h-4 w-full bg-slate-100 rounded-full"></div>
               <div className="h-4 w-5/6 bg-slate-100 rounded-full"></div>
            </div>
            <div className="mt-8 flex items-center gap-4 w-full p-4 bg-success-50 rounded-xl">
               <CheckCircle className="w-8 h-8 text-success-600 shrink-0" />
               <p className="text-success-800 font-semibold text-lg">AI Summary Ready for Doctor</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VALUE STRIP */}
      <section className="bg-slate-50 rounded-[2rem] p-8 md:p-12 border border-slate-100">
         <div className="grid md:grid-cols-3 gap-8 md:gap-12 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            <div className="flex flex-col items-center text-center space-y-4 pt-8 md:pt-0">
               <div className="bg-medical-100 p-4 rounded-full text-medical-700">
                  <Mic className="w-8 h-8" />
               </div>
               <h3 className="text-2xl font-bold text-slate-900">Speak or Type</h3>
               <p className="text-lg text-slate-600">Tell us about your symptoms naturally, just like talking to a doctor.</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 pt-8 md:pt-0">
               <div className="bg-medical-100 p-4 rounded-full text-medical-700">
                  <FileText className="w-8 h-8" />
               </div>
               <h3 className="text-2xl font-bold text-slate-900">Share Records</h3>
               <p className="text-lg text-slate-600">Upload previous prescriptions and medical reports securely.</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4 pt-8 md:pt-0">
               <div className="bg-medical-100 p-4 rounded-full text-medical-700">
                  <Users className="w-8 h-8" />
               </div>
               <h3 className="text-2xl font-bold text-slate-900">Doctor Review</h3>
               <p className="text-lg text-slate-600">Your structured clinical history is sent directly to your healthcare provider.</p>
            </div>
         </div>
      </section>

      {/* 3. FEATURE CARDS */}
      <section className="grid md:grid-cols-2 gap-8">
        <Link to="/documents" className="block group">
          <div className="bg-white p-10 rounded-[2rem] border-2 border-slate-100 shadow-sm transition-all hover:border-medical-400 hover:shadow-xl flex flex-col items-start gap-6 h-full relative overflow-hidden">
            <div className="p-5 bg-medical-50 text-medical-700 rounded-2xl group-hover:bg-medical-600 group-hover:text-white transition-colors relative z-10">
              <FileText className="w-10 h-10" />
            </div>
            <div className="relative z-10">
              <h3 className="text-3xl font-bold text-slate-900 mb-4">{t('myMedicalRecords')}</h3>
              <p className="text-xl text-slate-600">View your previous medical information and uploaded documents securely stored in your profile.</p>
            </div>
            <ArrowUpRight className="w-8 h-8 text-slate-300 absolute top-8 right-8 group-hover:text-medical-600 transition-colors" />
          </div>
        </Link>

        <Link to="/health-journey" className="block group">
          <div className="bg-white p-10 rounded-[2rem] border-2 border-slate-100 shadow-sm transition-all hover:border-medical-400 hover:shadow-xl flex flex-col items-start gap-6 h-full relative overflow-hidden">
            <div className="p-5 bg-medical-50 text-medical-700 rounded-2xl group-hover:bg-medical-600 group-hover:text-white transition-colors relative z-10">
              <Activity className="w-10 h-10" />
            </div>
            <div className="relative z-10">
              <h3 className="text-3xl font-bold text-slate-900 mb-4">{t('myHealthJourney')}</h3>
              <p className="text-xl text-slate-600">See your medical history, important events, and previous consultations organized over time.</p>
            </div>
            <ArrowUpRight className="w-8 h-8 text-slate-300 absolute top-8 right-8 group-hover:text-medical-600 transition-colors" />
          </div>
        </Link>
      </section>

      {/* 4. SECURITY MESSAGE */}
      <section className="flex justify-center">
         <div className="flex items-center gap-4 bg-medical-50 px-8 py-6 rounded-2xl text-medical-900 max-w-3xl">
            <ShieldCheck className="w-10 h-10 text-medical-600 shrink-0" />
            <div>
               <h4 className="text-xl font-bold mb-1">Your information is protected</h4>
               <p className="text-lg text-medical-800/80">Your medical information is collected to help prepare your clinical history for your healthcare provider.</p>
            </div>
         </div>
      </section>

      {/* 5. FOOTER */}
      <footer className="pt-16 pb-8 text-center text-slate-500 space-y-2">
         <p className="font-bold text-slate-800 text-lg">MediKiosk</p>
         <p className="text-base">AI-assisted pre-consultation clinical intake</p>
         <div className="flex items-center justify-center gap-4 text-sm pt-4">
            <span>SIH 2026</span>
            <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span>
            <span>Ministry of Ayush</span>
            <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span>
            <span>All India Institute of Ayurveda</span>
         </div>
      </footer>
    </div>
  )
}
