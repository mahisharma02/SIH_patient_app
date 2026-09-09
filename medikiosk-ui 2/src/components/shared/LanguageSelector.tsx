import { Globe } from "lucide-react"
import { useSession } from "../../context/SessionContext"
import type { Language } from "../../lib/translations"

export function LanguageSelector() {
  const { state, setLanguage } = useSession();

  const toggleLanguage = () => {
    const newLang: Language = state.language === 'en' ? 'hi' : 'en';
    setLanguage(newLang);
  };

  return (
    <button 
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-4 py-2.5 rounded-full text-base font-bold text-medical-900 bg-medical-50 border border-medical-200 shadow-sm cursor-pointer hover:bg-medical-100 transition-colors"
      aria-label="Toggle Language"
    >
      <Globe className="w-6 h-6 text-medical-600 shrink-0" />
      <span className="inline">
        {state.language === 'en' ? 'English ▼' : 'हिंदी ▼'}
      </span>
    </button>
  )
}
