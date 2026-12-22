import { Volume2, Type, Contrast } from "lucide-react"
import { useSession } from "../../context/SessionContext"
import type { TextSize } from "../../context/SessionContext"

export function AccessibilityControls() {
  const { state, setTextSize, setHighContrast, setAudioAssistance, t } = useSession();

  const cycleTextSize = () => {
    const sizes: TextSize[] = ['normal', 'large', 'xlarge'];
    const currentIndex = sizes.indexOf(state.accessibility.textSize);
    const nextIndex = (currentIndex + 1) % sizes.length;
    setTextSize(sizes[nextIndex]);
  };

  const toggleContrast = () => setHighContrast(!state.accessibility.highContrast);
  
  const toggleAudio = () => {
    setAudioAssistance(!state.accessibility.audioAssistance);
    // Simulated playback
    if (!state.accessibility.audioAssistance) {
      alert(t('playingAudio'));
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button 
        onClick={toggleAudio}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-base font-bold cursor-pointer transition-colors border shadow-sm ${state.accessibility.audioAssistance ? 'bg-medical-700 text-white border-medical-700' : 'text-medical-900 bg-medical-50 border-medical-200 hover:bg-medical-100'}`}
        aria-label="Toggle Audio"
      >
        <Volume2 className="w-6 h-6 shrink-0" />
        <span className="inline">{t('audioAssistance')}</span>
      </button>
      
      <button 
        onClick={cycleTextSize}
        className="flex items-center gap-2 text-medical-900 bg-medical-50 border border-medical-200 shadow-sm px-4 py-2.5 rounded-full text-base font-bold cursor-pointer hover:bg-medical-100 transition-colors"
        aria-label="Increase Text Size"
      >
        <Type className="w-6 h-6 text-medical-600 shrink-0" />
        <span className="inline">
           {state.accessibility.textSize === 'normal' && 'A'}
           {state.accessibility.textSize === 'large' && 'A+'}
           {state.accessibility.textSize === 'xlarge' && 'A++'}
        </span>
      </button>

      <button 
        onClick={toggleContrast}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-base font-bold cursor-pointer transition-colors border shadow-sm ${state.accessibility.highContrast ? 'bg-black text-white border-black' : 'text-medical-900 bg-medical-50 border-medical-200 hover:bg-medical-100'}`}
        aria-label="Toggle High Contrast"
      >
        <Contrast className="w-6 h-6 shrink-0" />
        <span className="inline">{t('highContrast')}</span>
      </button>
    </div>
  )
}
