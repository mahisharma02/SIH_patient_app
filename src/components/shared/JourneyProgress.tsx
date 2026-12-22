import { Check } from "lucide-react"
import { useSession } from "../../context/SessionContext"

interface Props {
  currentStep: number;
}

export function JourneyProgress({ currentStep }: Props) {
  const { t } = useSession();

  const steps = [
    { num: 1, label: t('stepPatient') },
    { num: 2, label: t('stepConsent') },
    { num: 3, label: t('stepHistory') },
    { num: 4, label: t('stepRecords') },
    { num: 5, label: t('stepReview') }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto mb-10 pt-4 px-4">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 rounded-full -z-10"></div>
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-medical-500 rounded-full -z-10 transition-all duration-500"
          style={{ width: `${Math.max(0, ((currentStep - 1) / (steps.length - 1)) * 100)}%` }}
        ></div>
        
        {steps.map((step) => {
          const isActive = step.num === currentStep;
          const isPassed = currentStep > step.num;
          
          return (
            <div key={step.num} className="flex flex-col items-center gap-2 bg-slate-50 px-2 transition-all">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors ${
                isActive ? 'border-medical-700 bg-medical-700 text-white shadow-md scale-110' :
                isPassed ? 'border-medical-500 bg-medical-500 text-white' :
                'border-slate-300 bg-white text-slate-400'
              }`}>
                {isPassed ? <Check className="w-5 h-5" /> : step.num}
              </div>
              <span className={`text-xs md:text-sm font-semibold text-center max-w-[80px] leading-tight ${isActive ? 'text-medical-900' : 'text-slate-500 hidden md:block'}`}>
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
