import { ShieldCheck, XCircle, Volume2, CheckCircle2 } from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "../components/ui/Card"
import { useNavigate } from "react-router-dom"
import { useSession } from "../context/SessionContext"
import { JourneyProgress } from "../components/shared/JourneyProgress"
import { PatientProfile } from "../components/shared/PatientProfile"
import { useState } from "react"

export function Consent() {
  const navigate = useNavigate();
  const { setConsent, t, state, setAudioAssistance } = useSession();
  const [showDeclineMessage, setShowDeclineMessage] = useState(false);

  const handleAgree = () => {
    setConsent(true);
    if (state.consultationType === "AYUSH") {
      navigate('/patient/ayush');
    } else {
      navigate('/patient/pre-consultation');
    }
  };

  const handleDecline = () => {
    setShowDeclineMessage(true);
  };

  const playAudioExplanation = () => {
    setAudioAssistance(true);
    alert(t('playingAudio'));
  };

  if (showDeclineMessage) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center animate-in fade-in space-y-6">
        <XCircle className="w-20 h-20 text-red-500 mx-auto" />
        <h2 className="text-3xl font-bold text-slate-900">{t('iDontAgree')}</h2>
        <p className="text-xl text-slate-600">{t('consentRequired')}</p>
        <div className="pt-8">
          <Button size="lg" variant="outline" className="py-6 px-12 text-lg" onClick={() => setShowDeclineMessage(false)}>
             {t('goBack')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <JourneyProgress currentStep={2} />
      
      <div className="max-w-3xl mx-auto py-4 mb-8">
         <PatientProfile patient={state.patient} />
      </div>

      <div className="max-w-3xl mx-auto">
        <Card className="border-medical-200 shadow-lg animate-in slide-in-from-bottom-4">
          <CardHeader className="text-center pb-8 border-b border-slate-100">
            <div className="mx-auto bg-medical-50 w-20 h-20 rounded-full flex items-center justify-center mb-4 text-medical-700">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <CardTitle className="text-4xl text-medical-950 mb-4">{t('beforeWeBegin')}</CardTitle>
            <CardDescription className="text-xl text-slate-700 leading-relaxed">
              {t('consentExplanation')}
            </CardDescription>
            <div className="mt-6 flex justify-center">
               <Button variant="outline" className="text-medical-700 border-medical-200 hover:bg-medical-50" onClick={playAudioExplanation}>
                  <Volume2 className="w-5 h-5 mr-2" /> {t('listenExplanation')}
               </Button>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-8 pt-8">
            <div>
               <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                  {t('whatCollected')}
               </h3>
               <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <CheckCircle2 className="w-6 h-6 text-success-600 shrink-0" />
                     <span className="font-semibold text-slate-800">{t('whatCollectedList1')}</span>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <CheckCircle2 className="w-6 h-6 text-success-600 shrink-0" />
                     <span className="font-semibold text-slate-800">{t('whatCollectedList2')}</span>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <CheckCircle2 className="w-6 h-6 text-success-600 shrink-0" />
                     <span className="font-semibold text-slate-800">{t('whatCollectedList3')}</span>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <CheckCircle2 className="w-6 h-6 text-success-600 shrink-0" />
                     <span className="font-semibold text-slate-800">{t('whatCollectedList4')}</span>
                  </div>
               </div>
            </div>

            <div className="bg-medical-50/50 p-6 rounded-xl border border-medical-100">
               <h3 className="text-xl font-bold text-medical-900 mb-2">
                  {t('whatHappen')}
               </h3>
               <p className="text-lg text-slate-700">
                  {t('whatHappenExplanation')}
               </p>
               <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-success-700">
                  <span className="text-xl">🔒</span> Your information is protected.
               </div>
            </div>
          </CardContent>
          
          <CardFooter className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-slate-100 bg-slate-50 rounded-b-xl">
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full text-xl py-8 text-slate-600 hover:text-slate-900 border-slate-300"
              onClick={handleDecline}
            >
              <XCircle className="w-6 h-6 mr-3" />
              {t('iDontAgree')}
            </Button>
            <Button 
              size="lg" 
              className="w-full text-xl py-8 bg-medical-700 hover:bg-medical-800 shadow-lg"
              onClick={handleAgree}
            >
              {t('iAgree')}
              <ShieldCheck className="w-6 h-6 ml-3" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
