import { useSession } from "../context/SessionContext"
import { Button } from "../components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card"
import { Link } from "react-router-dom"
import { Users, ShieldCheck, Mic, FileText, Clock, Stethoscope } from "lucide-react"

export function DemoControls() {
  const { loadDemoScenario } = useSession();

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-slate-900">Developer Demo Controls</h1>
        <p className="text-xl text-slate-600">This page is for development and testing only. Do not expose to normal users.</p>
      </div>

      <Card className="border-medical-200 shadow-md">
         <CardHeader className="bg-medical-50 border-b border-medical-100">
            <CardTitle className="text-2xl text-medical-900">Load Mock State</CardTitle>
            <CardDescription className="text-lg">Instantly populate the session state with mock data to test downstream modules.</CardDescription>
         </CardHeader>
         <CardContent className="p-8 flex flex-col sm:flex-row gap-6 justify-center">
            <Button size="lg" className="py-6 px-12 text-lg" onClick={() => {
               loadDemoScenario(false);
               alert('Normal demo patient loaded into SessionContext.');
            }}>
               Load Normal Demo Patient
            </Button>
            <Button size="lg" variant="outline" className="py-6 px-12 text-lg text-danger-600 border-danger-200 hover:bg-danger-50" onClick={() => {
               loadDemoScenario(true);
               alert('Red-flag demo patient loaded into SessionContext.');
            }}>
               Load Red-Flag Patient
            </Button>
         </CardContent>
      </Card>

      <section className="space-y-6 pt-8">
         <h2 className="text-2xl font-bold text-slate-900">Direct Route Navigation</h2>
         <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
               { to: '/login', icon: Users, title: 'Login / Role Selection', desc: 'Entry point for both roles' },
               { to: '/patient/home', icon: Users, title: 'Patient Home', desc: 'Patient portal landing page' },
               { to: '/patient/identify', icon: Users, title: 'Patient Identification', desc: 'ABHA / Aadhaar / New Patient' },
               { to: '/patient/consent', icon: ShieldCheck, title: 'Consent', desc: 'Patient consent flow' },
               { to: '/patient/pre-consultation', icon: Mic, title: 'Pre-Consultation', desc: 'Structured clinical history' },
               { to: '/patient/documents', icon: FileText, title: 'Medical Documents', desc: 'Upload and review records' },
               { to: '/patient/health-journey', icon: Clock, title: 'Health Journey', desc: 'Patient medical timeline' },
               { to: '/doctor/patients', icon: Stethoscope, title: 'Doctor Patient List', desc: 'Doctor portal — patient queue' },
               { to: '/doctor/patient/MK-0247', icon: Stethoscope, title: 'Doctor Case (Rahul)', desc: 'Sample case view' },
            ].map((nav) => (
               <Link key={nav.to} to={nav.to} className="block group">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-medical-400 hover:shadow-md transition-all flex items-start gap-4 h-full">
                     <div className="p-3 bg-slate-50 text-slate-500 rounded-xl group-hover:bg-medical-50 group-hover:text-medical-700 transition-colors">
                        <nav.icon className="w-6 h-6" />
                     </div>
                     <div>
                        <h4 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-medical-700 transition-colors">{nav.title}</h4>
                        <p className="text-base text-slate-500">{nav.desc}</p>
                     </div>
                  </div>
               </Link>
            ))}
         </div>
      </section>
    </div>
  )
}
