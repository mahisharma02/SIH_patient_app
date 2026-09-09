import { useState } from "react"
import { Mic, CheckCircle2, ArrowRight, ArrowLeft, Leaf, Edit3, User } from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { Navigate, useNavigate } from "react-router-dom"
import { useSession } from "../context/SessionContext"

type AyushStep = 
  | 'INTRO' 
  | 'PRAKRITI' 
  | 'VIKRITI' 
  | 'SARA' 
  | 'SAMHANANA' 
  | 'PRAMANA' 
  | 'SATMYA' 
  | 'SATTVA' 
  | 'AHARA_SHAKTI' 
  | 'VYAYAMA_SHAKTI' 
  | 'VAYA' 
  | 'AHARA_VIHARA' 
  | 'REVIEW';

const SECTIONS: AyushStep[] = [
  'PRAKRITI', 'VIKRITI', 'SARA', 'SAMHANANA', 'PRAMANA', 'SATMYA', 'SATTVA', 
  'AHARA_SHAKTI', 'VYAYAMA_SHAKTI', 'VAYA', 'AHARA_VIHARA'
];

export function AyushConsultation() {
  const { state, setAyushHistory } = useSession();
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState<AyushStep>('INTRO');
  const [voiceState, setVoiceState] = useState<'IDLE' | 'LISTENING' | 'PROCESSING' | 'TRANSCRIBED'>('IDLE');
  
  // Data store for AYUSH parameters
  const [ayushData, setAyushData] = useState<Record<string, any>>(state.ayushHistory || {});

  const handleNext = () => {
    if (currentStep === 'INTRO') {
      setCurrentStep('PRAKRITI');
      return;
    }
    const idx = SECTIONS.indexOf(currentStep);
    if (idx !== -1 && idx < SECTIONS.length - 1) {
      setCurrentStep(SECTIONS[idx + 1]);
    } else if (idx === SECTIONS.length - 1) {
      setCurrentStep('REVIEW');
    }
  };

  const handleBack = () => {
    const idx = SECTIONS.indexOf(currentStep);
    if (idx > 0) {
      setCurrentStep(SECTIONS[idx - 1]);
    } else {
      setCurrentStep('INTRO');
    }
  };

  const updateData = (section: string, key: string, value: any) => {
    setAyushData(prev => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [key]: value
      }
    }));
  };

  const renderProgress = () => {
    if (currentStep === 'INTRO' || currentStep === 'REVIEW') return null;
    const idx = SECTIONS.indexOf(currentStep);
    const progress = Math.max(5, ((idx + 1) / SECTIONS.length) * 100);
    
    return (
      <div className="max-w-4xl mx-auto mb-8 animate-in fade-in px-4">
        <div className="flex justify-between items-center mb-2">
          <Badge variant="outline" className="text-success-700 border-success-200 bg-success-50 text-xs px-2 py-1">Ayurvedic Assessment</Badge>
          <span className="text-sm font-semibold text-slate-500">Section {idx + 1} of {SECTIONS.length}</span>
        </div>
        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
          <div className="bg-success-600 h-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
    );
  };

  const VoiceRecorder = ({ onTranscribe }: { onTranscribe: (text: string) => void }) => {
    const handleVoice = () => {
      setVoiceState('LISTENING');
      setTimeout(() => {
        setVoiceState('PROCESSING');
        setTimeout(() => {
          setVoiceState('TRANSCRIBED');
          onTranscribe("My meal timings are irregular and my digestion feels slow.");
        }, 1500);
      }, 2000);
    };

    return (
      <div className="flex flex-col items-center justify-center py-6 border-t border-slate-100 mt-6">
        {voiceState === 'IDLE' && (
          <Button variant="secondary" size="lg" className="rounded-full px-8 h-14 border border-medical-200 shadow-sm" onClick={handleVoice}>
            <Mic className="w-5 h-5 mr-3 text-medical-700" />
            <span className="text-medical-900 font-semibold">Answer with Voice</span>
          </Button>
        )}
        {voiceState === 'LISTENING' && (
          <div className="flex flex-col items-center gap-3">
             <div className="w-16 h-16 rounded-full bg-danger-50 flex items-center justify-center animate-pulse shadow-inner">
                <Mic className="w-8 h-8 text-danger-500" />
             </div>
             <p className="text-danger-600 font-bold tracking-wide">Listening...</p>
          </div>
        )}
        {voiceState === 'PROCESSING' && (
          <p className="text-medical-700 font-bold animate-pulse">Processing voice...</p>
        )}
        {voiceState === 'TRANSCRIBED' && (
          <div className="text-center w-full animate-in zoom-in-95">
            <p className="bg-slate-50 p-4 rounded-xl text-lg font-medium text-slate-700 border border-slate-200 mb-4 shadow-sm">
               "My meal timings are irregular and my digestion feels slow."
            </p>
            <div className="flex gap-4 justify-center">
               <Button variant="outline" onClick={() => setVoiceState('IDLE')}>Try Again</Button>
               <Button onClick={() => setVoiceState('IDLE')} className="bg-medical-700 hover:bg-medical-800">Accept Response <CheckCircle2 className="w-4 h-4 ml-2"/></Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderIntro = () => (
    <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-8 animate-in fade-in slide-in-from-bottom-8">
      <div className="mx-auto w-24 h-24 bg-success-50 text-success-700 rounded-full flex items-center justify-center shadow-sm border border-success-100">
         <Leaf className="w-12 h-12" />
      </div>
      <div className="space-y-4">
         <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">Ayurveda / AYUSH Consultation</h2>
         <p className="text-xl text-slate-600 max-w-lg mx-auto leading-relaxed">
            Your consultation includes additional questions used to prepare a comprehensive Ayurvedic case history for your physician.
         </p>
      </div>
      <div className="pt-8">
         <Button size="lg" className="py-8 px-16 text-xl bg-success-700 hover:bg-success-800 rounded-2xl shadow-lg transition-transform hover:scale-105" onClick={handleNext}>
            Continue <ArrowRight className="w-6 h-6 ml-3" />
         </Button>
      </div>
    </div>
  );

  const SectionWrapper = ({ title, desc, children }: { title: string, desc: string, children: React.ReactNode }) => (
    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-right-8 px-4">
       <Card className="border-medical-200 shadow-md rounded-2xl overflow-hidden">
          <CardHeader className="bg-medical-50/50 pb-6 border-b border-medical-100">
             <CardTitle className="text-2xl md:text-3xl font-bold text-medical-950">{title}</CardTitle>
             <p className="text-slate-600 text-lg mt-2">{desc}</p>
          </CardHeader>
          <CardContent className="pt-8 pb-8">
             {children}
          </CardContent>
       </Card>
       <div className="flex justify-between items-center mt-8">
          <Button variant="outline" size="lg" onClick={handleBack} className="px-8 h-14 text-lg border-slate-300">
             <ArrowLeft className="w-5 h-5 mr-2" /> Back
          </Button>
          <Button size="lg" onClick={handleNext} className="px-12 h-14 text-lg bg-medical-700 hover:bg-medical-800 shadow-md">
             Next <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
       </div>
    </div>
  );

  const renderQuestion = (section: string, key: string, question: string, options: string[], isMulti = false) => {
    const value = ayushData[section]?.[key];
    const isSelected = (opt: string) => isMulti ? (value || []).includes(opt) : value === opt;
    
    return (
      <div className="mb-10 last:mb-0">
        <h3 className="text-xl font-bold text-slate-900 mb-4">{question}</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {options.map((opt, i) => (
            <Button
              key={i}
              variant="outline"
              className={`h-auto py-5 px-5 text-left justify-start text-lg transition-all rounded-xl ${isSelected(opt) ? 'bg-medical-50 border-medical-500 ring-2 ring-medical-200 text-medical-900' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}
              onClick={() => {
                if (isMulti) {
                   const curr = value || [];
                   updateData(section, key, curr.includes(opt) ? curr.filter((x:any) => x !== opt) : [...curr, opt]);
                } else {
                   updateData(section, key, opt);
                }
              }}
            >
              {opt}
            </Button>
          ))}
        </div>
      </div>
    );
  };

  const sectionsRenderers = {
    PRAKRITI: () => (
      <SectionWrapper title="Tell us about your usual body type, appetite, sleep, and daily characteristics." desc="This helps us understand your natural constitution.">
        {renderQuestion('PRAKRITI', 'build', 'How would you describe your usual body build?', ['Thin', 'Medium', 'Broad / Heavy', 'Not sure'])}
        {renderQuestion('PRAKRITI', 'appetite', 'How is your usual appetite?', ['Low', 'Moderate', 'Strong', 'Variable', 'Not sure'])}
        {renderQuestion('PRAKRITI', 'sleep', 'How is your usual sleep?', ['Light', 'Moderate', 'Deep', 'Variable', 'Not sure'])}
        {renderQuestion('PRAKRITI', 'temperature', 'How does your body usually respond to hot weather?', ['Dislike heat', 'Comfortable', 'Prefer warmth', 'Not sure'])}
        {renderQuestion('PRAKRITI', 'energy', 'How would you describe your usual energy level?', ['Low', 'Moderate', 'High', 'Variable'])}
        {renderQuestion('PRAKRITI', 'temperament', 'How would you describe your usual temperament?', ['Calm', 'Active', 'Intense', 'Variable', 'Prefer not to say'])}
      </SectionWrapper>
    ),
    VIKRITI: () => (
      <SectionWrapper title="How are you feeling compared with your usual health?" desc="Tell us about your current symptoms and changes.">
        <div className="mb-8 space-y-4">
           <h3 className="text-xl font-bold text-slate-900">What is your main health problem right now?</h3>
           <textarea 
             className="w-full border border-slate-300 rounded-xl p-4 text-lg focus:ring-2 focus:ring-medical-500 focus:border-medical-500 shadow-sm" 
             rows={4}
             placeholder="Type your symptoms here..."
             value={ayushData['VIKRITI']?.['problem'] || ''}
             onChange={(e) => updateData('VIKRITI', 'problem', e.target.value)}
           ></textarea>
        </div>
        {renderQuestion('VIKRITI', 'appetite_change', 'Has your appetite changed?', ['Yes', 'No', 'Not sure'])}
        {renderQuestion('VIKRITI', 'sleep_change', 'Has your sleep changed?', ['Yes', 'No', 'Not sure'])}
        {renderQuestion('VIKRITI', 'bowel_change', 'Have your bowel habits changed?', ['Yes', 'No', 'Not sure'])}
        <VoiceRecorder onTranscribe={(txt) => updateData('VIKRITI', 'problem', (ayushData['VIKRITI']?.['problem'] || '') + ' ' + txt)} />
      </SectionWrapper>
    ),
    SARA: () => (
      <SectionWrapper title="General Physical Condition" desc="We will ask a few questions about your physical strength and tissues.">
        {renderQuestion('SARA', 'strength', 'How would you describe your overall physical strength?', ['Low', 'Moderate', 'Good', 'Not sure'])}
        {renderQuestion('SARA', 'stamina', 'How would you describe your general stamina?', ['Low', 'Moderate', 'Good', 'Not sure'])}
        {renderQuestion('SARA', 'skin', 'How would you describe the condition of your skin and hair?', ['Normal', 'Dry', 'Oily', 'Changes noticed', 'Not sure'])}
      </SectionWrapper>
    ),
    SAMHANANA: () => (
      <SectionWrapper title="Body Structure" desc="Information about your muscular and skeletal build.">
        {renderQuestion('SAMHANANA', 'build', 'How would you describe your overall body build?', ['Thin', 'Medium', 'Well-built', 'Heavy', 'Not sure'])}
        {renderQuestion('SAMHANANA', 'muscles', 'How would you describe your muscular development?', ['Low', 'Moderate', 'Good', 'Not sure'])}
        {renderQuestion('SAMHANANA', 'weakness', 'Do you frequently experience physical weakness?', ['Yes', 'No', 'Sometimes', 'Not sure'])}
      </SectionWrapper>
    ),
    PRAMANA: () => (
      <SectionWrapper title="Physical Measurements" desc="Please enter your height and weight if you know them.">
        <div className="grid md:grid-cols-2 gap-8 mb-8">
           <div>
              <label className="block text-xl font-bold text-slate-900 mb-3">Height (cm)</label>
              <input type="number" className="w-full border border-slate-300 rounded-xl p-4 text-2xl focus:ring-2 focus:ring-medical-500 focus:border-medical-500 shadow-sm" placeholder="e.g. 165"
                 value={ayushData['PRAMANA']?.['height'] || ''}
                 onChange={(e) => updateData('PRAMANA', 'height', e.target.value)}
              />
           </div>
           <div>
              <label className="block text-xl font-bold text-slate-900 mb-3">Weight (kg)</label>
              <input type="number" className="w-full border border-slate-300 rounded-xl p-4 text-2xl focus:ring-2 focus:ring-medical-500 focus:border-medical-500 shadow-sm" placeholder="e.g. 68"
                 value={ayushData['PRAMANA']?.['weight'] || ''}
                 onChange={(e) => updateData('PRAMANA', 'weight', e.target.value)}
              />
           </div>
        </div>
        <div className="bg-medical-50 border border-medical-100 p-4 rounded-xl text-center font-medium text-medical-800 flex items-center justify-center gap-2">
           <span className="w-2 h-2 rounded-full bg-medical-500"></span> BMI is calculated automatically from these measurements.
        </div>
      </SectionWrapper>
    ),
    SATMYA: () => (
      <SectionWrapper title="Food & Lifestyle Adaptability" desc="Information about your usual food tolerance.">
        {renderQuestion('SATMYA', 'food_type', 'What type of food do you normally eat?', ['Vegetarian', 'Non-vegetarian', 'Mixed', 'Other'])}
        {renderQuestion('SATMYA', 'food_change', 'Have your food habits changed recently?', ['Yes', 'No', 'Not sure'])}
        {renderQuestion('SATMYA', 'outside_food', 'Are you accustomed to eating outside food?', ['Frequently', 'Sometimes', 'Rarely', 'Never'])}
      </SectionWrapper>
    ),
    SATTVA: () => (
      <SectionWrapper title="General Well-being" desc="We'd like to understand a little about your psychological characteristics.">
        {renderQuestion('SATTVA', 'stress', 'How do you usually handle stressful situations?', ['Easily', 'With some difficulty', 'With significant difficulty', 'Not sure'])}
        {renderQuestion('SATTVA', 'concentration', 'How would you describe your usual concentration?', ['Good', 'Moderate', 'Difficult', 'Variable'])}
        {renderQuestion('SATTVA', 'mood', 'How has your mood been recently?', ['Stable', 'Sometimes low', 'Often low', 'Prefer not to say'])}
        {renderQuestion('SATTVA', 'confidence', 'How would you describe your confidence in handling difficult situations?', ['Low', 'Moderate', 'High', 'Not sure'])}
      </SectionWrapper>
    ),
    AHARA_SHAKTI: () => (
      <SectionWrapper title="Digestion & Appetite" desc="Details about your food intake capacity.">
        {renderQuestion('AHARA_SHAKTI', 'appetite', 'How is your appetite usually?', ['Low', 'Moderate', 'Strong', 'Variable'])}
        {renderQuestion('AHARA_SHAKTI', 'meals', 'How many meals do you usually eat each day?', ['1', '2', '3', '4+', 'Variable'])}
        {renderQuestion('AHARA_SHAKTI', 'amount', 'How much food do you usually eat comfortably at one meal?', ['Small amount', 'Moderate amount', 'Large amount', 'Variable'])}
        {renderQuestion('AHARA_SHAKTI', 'indigestion', 'Do you frequently experience indigestion?', ['Never', 'Sometimes', 'Frequently'])}
      </SectionWrapper>
    ),
    VYAYAMA_SHAKTI: () => (
      <SectionWrapper title="Physical Capacity" desc="Details about your exercise habits and stamina.">
        {renderQuestion('VYAYAMA_SHAKTI', 'activity', 'How physically active are you on a normal day?', ['Very active', 'Moderately active', 'Lightly active', 'Mostly inactive'])}
        {renderQuestion('VYAYAMA_SHAKTI', 'exercise', 'How often do you exercise?', ['Daily', 'Several times a week', 'Occasionally', 'Never'])}
        {renderQuestion('VYAYAMA_SHAKTI', 'duration', 'How long can you exercise comfortably?', ['Less than 10 minutes', '10–30 minutes', '30–60 minutes', 'More than 60 minutes', 'Not sure'])}
        {renderQuestion('VYAYAMA_SHAKTI', 'tired', 'Do you become tired quickly during physical activity?', ['Yes', 'No', 'Sometimes'])}
      </SectionWrapper>
    ),
    VAYA: () => (
      <SectionWrapper title="Age Category" desc="Your age from your patient profile is used here.">
         <div className="flex flex-col items-center justify-center py-12">
            <div className="w-24 h-24 bg-medical-50 rounded-full flex items-center justify-center mb-6 text-medical-700 shadow-inner">
               <User className="w-12 h-12" />
            </div>
            <h3 className="text-5xl font-bold text-slate-900 mb-4">{state.patient?.age || 42} <span className="text-2xl text-slate-500 font-medium">years</span></h3>
            <p className="text-xl text-slate-600 bg-slate-50 px-6 py-3 rounded-full border border-slate-100">Your age has been automatically added to the Ayurvedic assessment.</p>
         </div>
      </SectionWrapper>
    ),
    AHARA_VIHARA: () => (
      <SectionWrapper title="Lifestyle & Routine" desc="Information about your daily habits.">
        {renderQuestion('AHARA_VIHARA', 'meal_timing', 'Are your meal timings generally fixed or irregular?', ['Fixed', 'Irregular', 'Variable'])}
        {renderQuestion('AHARA_VIHARA', 'water', 'How would you describe your daily water intake?', ['High', 'Adequate', 'Low', 'Not sure'])}
        {renderQuestion('AHARA_VIHARA', 'sleep_pattern', 'How is your usual sleep pattern?', ['Sleep early, wake early', 'Sleep late, wake late', 'Irregular', 'Disturbed'])}
      </SectionWrapper>
    )
  };

  const renderReview = () => (
    <div className="max-w-4xl mx-auto space-y-8 pb-16 px-4 animate-in fade-in">
       <div className="text-center mb-10">
          <div className="mx-auto w-20 h-20 bg-success-50 text-success-700 rounded-full flex items-center justify-center mb-6">
             <Leaf className="w-10 h-10" />
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-4">Your Ayurvedic History</h2>
          <p className="text-xl text-slate-600">Please verify the collected information before submitting.</p>
       </div>

       <div className="space-y-4">
          {SECTIONS.map((sec, idx) => (
             <Card key={idx} className="shadow-sm border-slate-200 overflow-hidden group">
                <div className="p-6 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors">
                   <div>
                      <p className="text-sm font-bold text-success-700 uppercase tracking-wider mb-1">{sec.replace('_', ' ')}</p>
                      <p className="text-lg font-medium text-slate-900">
                         {sec === 'PRAMANA' ? 'Height / Weight collected' : 
                          sec === 'VAYA' ? `${state.patient?.age || 42} years` : 
                          'Responses collected'}
                      </p>
                   </div>
                   <Button variant="ghost" className="text-medical-700 hover:text-medical-800 opacity-80 group-hover:opacity-100" onClick={() => setCurrentStep(sec)}>
                      <Edit3 className="w-4 h-4 mr-2" /> Edit
                   </Button>
                </div>
             </Card>
          ))}
       </div>

       <div className="flex justify-center pt-10">
          <Button 
            size="lg" 
            className="w-full sm:w-auto py-8 px-16 text-xl bg-success-700 hover:bg-success-800 shadow-xl transition-transform hover:scale-105"
            onClick={() => {
               setAyushHistory(ayushData);
               navigate('/patient/documents');
            }}
          >
             Confirm Ayurvedic History <CheckCircle2 className="w-6 h-6 ml-3" />
          </Button>
       </div>
    </div>
  );

  if (!state.consent.granted) {
    return <Navigate to="/patient/consent" replace />;
  }

  return (
    <div className="min-h-screen pt-8 pb-16">
      {renderProgress()}
      {currentStep === 'INTRO' && renderIntro()}
      {currentStep !== 'INTRO' && currentStep !== 'REVIEW' && sectionsRenderers[currentStep as keyof typeof sectionsRenderers]()}
      {currentStep === 'REVIEW' && renderReview()}
    </div>
  )
}
