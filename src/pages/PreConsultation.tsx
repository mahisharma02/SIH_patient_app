import { useState, useEffect } from "react"
import { Mic, CheckCircle2, AlertTriangle, ArrowRight, Check, ShieldAlert, Activity } from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { Navigate, useNavigate } from "react-router-dom"
import { useSession } from "../context/SessionContext"
import { JourneyProgress } from "../components/shared/JourneyProgress"
import { PatientProfile } from "../components/shared/PatientProfile"
import { useSpeechRecognition } from "../lib/useSpeechRecognition"
import { generateNextQuestion } from "../services/ai"

type Step = 
  | 'PATIENT_INFO' 
  | 'CHIEF_COMPLAINT' 
  | 'AI_UNDERSTANDING' 
  | 'ADAPTIVE_QUESTIONS' 
  | 'REVIEW_HISTORY' 
  | 'HANDOFF';

interface Question {
  id: string;
  text: string;
  type: 'options' | 'yesno';
  options?: string[];
}

const defaultQuestion: Question = { id: 'q1', text: 'When did your symptoms start?', type: 'options', options: ['Today', 'Yesterday', '3 days ago', 'More than a week ago'] };

export function PreConsultation() {
  const { state, setClinicalHistory, t } = useSession();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState<Step>('PATIENT_INFO');

  
  // Chief Complaint States
  const [complaintText, setComplaintText] = useState(state.clinicalHistory.chiefComplaint || "");
  const [voiceState, setVoiceState] = useState<'IDLE' | 'LISTENING' | 'PROCESSING' | 'TRANSCRIBED'>('IDLE');
  const [isRedFlag, setIsRedFlag] = useState(false);

  // Adaptive Questions States
  const [currentQuestion, setCurrentQuestion] = useState<Question>(defaultQuestion);
  const [questionCount, setQuestionCount] = useState(0);
  const MAX_QUESTIONS = 4;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Text-To-Speech Effect
  useEffect(() => {
    if (currentStep === 'ADAPTIVE_QUESTIONS' && !isAiLoading) {
      speakText(currentQuestion.text);
    }
    return () => {
      window.speechSynthesis?.cancel();
    }
  }, [currentQuestion, currentStep, isAiLoading]);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // stop any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      // Optional: Select a specific voice, customize rate/pitch
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Progress tracking
  const steps = [
    { key: 'PATIENT_INFO', label: 'Patient Info' },
    { key: 'CHIEF_COMPLAINT', label: 'Complaint' },
    { key: 'AI_UNDERSTANDING', label: 'AI Review' },
    { key: 'ADAPTIVE_QUESTIONS', label: 'Details' },
    { key: 'REVIEW_HISTORY', label: 'Summary' }
  ];

  const getProgressPercentage = () => {
    if (currentStep === 'ADAPTIVE_QUESTIONS') {
      const baseProgress = 50;
      const questionProgress = (questionCount / MAX_QUESTIONS) * 30;
      return baseProgress + questionProgress;
    }
    const index = steps.findIndex(s => s.key === currentStep);
    return Math.max(0, (index / steps.length) * 100);
  };

  const { isListening, transcript, startListening, stopListening, hasSupport } = useSpeechRecognition();
  
  useEffect(() => {
    if (isListening && transcript) {
      setComplaintText(transcript);
    }
  }, [isListening, transcript]);

  useEffect(() => {
    // When listening stops and we have text, move to processing
    if (!isListening && voiceState === 'LISTENING' && transcript) {
      setVoiceState('PROCESSING');
      setTimeout(() => {
        setVoiceState('TRANSCRIBED');
      }, 500);
    } else if (!isListening && voiceState === 'LISTENING' && !transcript) {
      setVoiceState('IDLE');
    }
  }, [isListening, voiceState, transcript]);

  const handleSimulateVoice = () => {
    if (!hasSupport) {
      alert("Your browser does not support Speech Recognition. Please type your complaint.");
      return;
    }
    setVoiceState('LISTENING');
    startListening();
  };

  const handleEmergencyDemo = () => {
    setVoiceState('LISTENING');
    setTimeout(() => {
      setVoiceState('PROCESSING');
      setTimeout(() => {
        setVoiceState('TRANSCRIBED');
        setComplaintText("I have severe chest pain and shortness of breath.");
        setIsRedFlag(true);
      }, 1500);
    }, 2000);
  };

  const answerQuestion = async (answer: string) => {
    const qId = currentQuestion.id;
    const newAnswers = { ...answers, [qId]: answer };
    setAnswers(newAnswers);
    
    if (questionCount < MAX_QUESTIONS - 1) {
      setQuestionCount(prev => prev + 1);
      setIsAiLoading(true);
      
      // Build context from previous answers
      const context = Object.values(newAnswers);
      
      const nextQ = await generateNextQuestion(context, complaintText);
      if (nextQ) {
        setCurrentQuestion(nextQ);
      } else {
        // Fallback if AI fails or no key
        setCurrentQuestion({ id: `q_${Date.now()}`, text: 'Can you provide any other details?', type: 'yesno' });
      }
      setIsAiLoading(false);
    } else {
      // Build HPI array from answers
      const newHpi = Object.values(newAnswers);
      
      setClinicalHistory({ hpi: newHpi });
      setCurrentStep('REVIEW_HISTORY');
    }
  };

  const renderPatientInfo = () => (
    <div className="max-w-2xl mx-auto animate-in fade-in space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-medical-950 mb-2">Patient Profile</h2>
        <p className="text-slate-600">Please confirm these details are correct.</p>
      </div>

      <PatientProfile patient={state.patient} />

      <div className="flex justify-center pt-8">
        <Button size="lg" className="px-12 py-6 text-xl bg-medical-700 hover:bg-medical-800" onClick={() => setCurrentStep('CHIEF_COMPLAINT')}>
          Yes, {t('continue')} <ArrowRight className="ml-2 w-6 h-6" />
        </Button>
      </div>
    </div>
  );

  const renderChiefComplaint = () => (
    <div className="max-w-3xl mx-auto space-y-8">
      
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-bold text-medical-950">What brings you to the hospital today?</h2>
        <p className="text-xl text-slate-600">Please speak clearly or type your main problem.</p>
      </div>

      <Card className="border-2 border-medical-100 shadow-lg min-h-[300px] flex flex-col items-center justify-center p-8">
        {voiceState === 'IDLE' && (
          <div className="space-y-8 w-full">
            <div className="flex justify-center">
              <Button 
                onClick={handleSimulateVoice}
                className="w-40 h-40 rounded-full bg-medical-700 hover:bg-medical-800 shadow-xl flex flex-col gap-3 transition-transform hover:scale-105"
              >
                <Mic className="w-12 h-12 text-white" />
                <span className="text-xl font-medium">Speak</span>
              </Button>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-sm uppercase">
                <span className="bg-white px-4 text-slate-500 font-semibold tracking-wider">Or</span>
              </div>
            </div>

            <div className="flex justify-center">
              <Button variant="outline" size="lg" className="text-lg py-6 px-12 h-auto" onClick={() => setVoiceState('TRANSCRIBED')}>
                Type Complaint
              </Button>
            </div>
            
            {/* Hidden debug button for red flag */}
            <button className="text-transparent absolute bottom-2 right-2 text-xs" onClick={handleEmergencyDemo}>demo</button>
          </div>
        )}

        {voiceState === 'LISTENING' && (
          <div className="flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-300">
            <div 
              className="w-32 h-32 rounded-full bg-danger-50 flex items-center justify-center relative cursor-pointer"
              onClick={() => stopListening()}
            >
              <div className="absolute inset-0 rounded-full bg-danger-100 animate-ping opacity-75"></div>
              <Mic className="w-12 h-12 text-danger-500 relative z-10" />
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-danger-600 mb-2 flex items-center justify-center gap-2">
                <span className="w-3 h-3 rounded-full bg-danger-600 animate-pulse"></span>
                Listening... (Click to stop)
              </h3>
              <p className="text-slate-500 text-lg">Please speak clearly.</p>
              {transcript && (
                <p className="mt-4 text-medical-700 italic text-xl">"{transcript}"</p>
              )}
            </div>
          </div>
        )}

        {voiceState === 'PROCESSING' && (
          <div className="flex flex-col items-center gap-6">
            <div className="w-24 h-24 flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-medical-200 border-t-medical-700 rounded-full animate-spin"></div>
            </div>
            <h3 className="text-2xl font-bold text-medical-900">Understanding your response...</h3>
          </div>
        )}

        {voiceState === 'TRANSCRIBED' && (
          <div className="w-full animate-in slide-in-from-bottom-4 duration-300">
            <p className="text-slate-500 font-semibold uppercase tracking-wider mb-3">You said:</p>
            <textarea
              aria-label="Your complaint"
              value={complaintText}
              onChange={event => setComplaintText(event.target.value)}
              placeholder="Describe your main complaint"
              className="w-full min-h-32 bg-slate-50 border border-slate-200 p-6 rounded-xl text-2xl font-medium text-slate-800 mb-8"
            />
            
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" size="lg" className="py-8 text-xl" onClick={() => setVoiceState('IDLE')}>
                Edit
              </Button>
              <Button size="lg" className="py-8 text-xl bg-medical-700 hover:bg-medical-800" disabled={!complaintText.trim()} onClick={() => {
                setClinicalHistory({ chiefComplaint: complaintText.trim() });
                setCurrentStep('AI_UNDERSTANDING');
              }}>
                Correct <Check className="w-6 h-6 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );

  const renderAIUnderstanding = () => (
    <div className="max-w-2xl mx-auto text-center space-y-8">
      {isRedFlag && (
        <Card className="border-danger-500 bg-danger-50 shadow-lg animate-in slide-in-from-top-4">
          <CardContent className="p-8 flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center text-danger-600">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-danger-700">PRIORITY TRIAGE ALERT</h2>
            <p className="text-lg text-danger-900 font-medium">Potential emergency symptoms detected.</p>
            <p className="text-danger-800">Please contact triage staff immediately.</p>
            <Button variant="danger" size="lg" className="mt-4" onClick={() => window.location.reload()}>
              Start Over
            </Button>
          </CardContent>
        </Card>
      )}

      {!isRedFlag && (
        <>
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-success-100 text-success-600 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold text-medical-950">Structured Interpretation</h2>
          </div>

          <Card className="shadow-md text-left">
            <CardContent className="p-8 space-y-6">
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase">Current complaint</p>
                <p className="text-2xl font-medium text-slate-900">{complaintText.trim()}</p>
              </div>
              <div className="h-px bg-slate-100 w-full"></div>
              <div>
                <p className="text-sm font-semibold text-slate-500 uppercase">Duration</p>
                <p className="text-2xl font-medium text-slate-900">To be confirmed in the next questions</p>
              </div>
            </CardContent>
          </Card>

          <div className="pt-4">
            <p className="text-xl font-medium text-slate-700 mb-6">Is this correct?</p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" size="lg" className="px-8 py-6 text-lg" onClick={() => setCurrentStep('CHIEF_COMPLAINT')}>
                Edit
              </Button>
              <Button size="lg" className="px-12 py-6 text-lg" onClick={() => setCurrentStep('ADAPTIVE_QUESTIONS')}>
                Yes, continue <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderAdaptiveQuestions = () => {
    const question = currentQuestion;
    return (
      <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto h-[70vh]">
        
        {/* Main Question Area */}
        <div className="flex-1 flex flex-col">
          <Card className="flex-1 border-medical-200 shadow-md flex flex-col p-8">
            <div className="mb-8">
              <Badge variant="secondary" className="mb-4">Question {questionCount + 1} of {MAX_QUESTIONS}</Badge>
              <div className="flex items-start gap-4">
                 <h2 className="text-3xl md:text-4xl font-bold text-medical-950 leading-tight flex-1">
                   {isAiLoading ? 'Analyzing your responses...' : question.text}
                 </h2>
                 {!isAiLoading && (
                   <Button variant="ghost" className="p-3 rounded-full text-medical-600 hover:bg-medical-100" onClick={() => speakText(question.text)}>
                      {isSpeaking ? <Activity className="w-6 h-6 animate-pulse" /> : <Mic className="w-6 h-6" />}
                   </Button>
                 )}
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-4">
              {!isAiLoading && question.type === 'options' && question.options?.map((opt, idx) => (
                <Button 
                  key={idx} 
                  variant="outline" 
                  className="h-auto py-6 text-xl justify-start px-6 border-slate-300 hover:border-medical-500 hover:bg-medical-50 transition-all text-left"
                  onClick={() => answerQuestion(opt)}
                >
                  {opt}
                </Button>
              ))}

              {!isAiLoading && question.type === 'yesno' && (
                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="h-auto py-8 text-2xl border-slate-300 hover:border-medical-500 hover:bg-medical-50" onClick={() => answerQuestion('Yes')}>
                    Yes
                  </Button>
                  <Button variant="outline" className="h-auto py-8 text-2xl border-slate-300 hover:border-medical-500 hover:bg-medical-50" onClick={() => answerQuestion('No')}>
                    No
                  </Button>
                  <Button variant="ghost" className="col-span-2 py-4 text-lg text-slate-500" onClick={() => answerQuestion('Don\'t know')}>
                    I don't know
                  </Button>
                </div>
              )}
            </div>
            
            <div className="mt-8 pt-8 border-t border-slate-100 flex justify-center">
               <Button variant="secondary" size="lg" className="rounded-full px-8 gap-3 h-14 text-lg" onClick={() => {}}>
                  <Mic className="w-5 h-5 text-medical-700" />
                  Answer with Voice
               </Button>
            </div>
          </Card>
        </div>

        {/* Side Panel for Progress/History */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          <Card className="border-medical-100 bg-slate-50/50 shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-200">
              <CardTitle className="text-lg">Progress</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
               <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                 <div 
                   className="bg-medical-700 h-full transition-all duration-500 ease-out"
                   style={{ width: `${getProgressPercentage()}%` }}
                 ></div>
               </div>
               
               <div className="space-y-3 pt-4 text-sm font-medium">
                  <div className="flex items-center gap-2 text-success-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Main complaint
                  </div>
                  <div className="flex items-center gap-2 text-success-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Duration
                  </div>
                  
                  <div className="flex items-center gap-2 text-medical-700 bg-medical-50 p-2 rounded -mx-2">
                    <div className="w-4 h-4 rounded-full border-2 border-medical-700 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-medical-700 rounded-full animate-pulse"></div>
                    </div>
                    Symptom details
                  </div>
                  
                  <div className="flex items-center gap-2 text-slate-400">
                    <div className="w-4 h-4 rounded-full border-2 border-slate-300"></div>
                    Past medical history
                  </div>
               </div>
            </CardContent>
          </Card>
        </div>

      </div>
    );
  };

  const renderReviewHistory = () => (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-medical-950">Review your information</h2>
        <p className="text-lg text-slate-600">Please verify the collected information before submitting.</p>
      </div>

      <div className="flex gap-6 items-center bg-success-50 p-4 rounded-xl border border-success-200">
         <div className="flex-1 flex items-center gap-4">
            <div className="w-12 h-12 bg-success-100 rounded-full flex items-center justify-center text-success-600">
               <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
               <h4 className="font-semibold text-success-900 text-lg">Clinical History Generated</h4>
               <p className="text-success-700">Based on your answers, we have structured your history.</p>
            </div>
         </div>
         <div className="text-right border-l border-success-200 pl-6">
            <div className="text-2xl font-bold text-success-700">82%</div>
            <div className="text-sm font-medium text-success-600">Complete</div>
         </div>
      </div>

      <Card className="shadow-md border-slate-200 divide-y divide-slate-100">
        <div className="p-6 flex justify-between items-start hover:bg-slate-50 transition-colors">
          <div>
            <p className="text-xs font-bold text-medical-700 uppercase tracking-wider mb-1">Chief Complaint</p>
            <p className="text-lg font-medium text-slate-900">{state.clinicalHistory.chiefComplaint || 'Not provided'}</p>
          </div>
          <Button variant="ghost" className="text-medical-700 hover:text-medical-800">Edit</Button>
        </div>

        <div className="p-6 flex justify-between items-start hover:bg-slate-50 transition-colors">
          <div>
            <p className="text-xs font-bold text-medical-700 uppercase tracking-wider mb-2">History of Present Illness (HPI)</p>
            <ul className="list-disc pl-5 space-y-1 text-slate-700">
               {state.clinicalHistory.hpi.length > 0 ? (
                 state.clinicalHistory.hpi.map((item, idx) => (
                   <li key={idx}>{item}</li>
                 ))
               ) : (
                 <li className="text-slate-400 italic">No detailed history collected.</li>
               )}
            </ul>
          </div>
          <Button variant="ghost" className="text-medical-700 hover:text-medical-800">Edit</Button>
        </div>

        <div className="p-6 flex justify-between items-start hover:bg-slate-50 transition-colors">
          <div>
            <p className="text-xs font-bold text-medical-700 uppercase tracking-wider mb-1">Past Medical History</p>
            <p className="text-lg text-slate-700">Type 2 diabetes</p>
          </div>
          <Button variant="ghost" className="text-medical-700 hover:text-medical-800">Edit</Button>
        </div>
        
        <div className="p-6 flex justify-between items-start hover:bg-slate-50 transition-colors">
          <div>
            <p className="text-xs font-bold text-medical-700 uppercase tracking-wider mb-1">Medications</p>
            <p className="text-lg text-slate-700">Metformin 500 mg twice daily</p>
          </div>
          <Button variant="ghost" className="text-medical-700 hover:text-medical-800">Edit</Button>
        </div>

        <div className="p-6 flex justify-between items-start hover:bg-slate-50 transition-colors bg-warning-50/30">
          <div>
            <p className="text-xs font-bold text-warning-700 uppercase tracking-wider mb-2 flex items-center gap-1">
               <AlertTriangle className="w-3.5 h-3.5" /> Missing Information
            </p>
            <ul className="space-y-1 text-slate-600">
               <li>• Surgical history <span className="text-slate-400 italic">(Not provided)</span></li>
               <li>• Allergy confirmation <span className="text-slate-400 italic">(Unknown)</span></li>
            </ul>
          </div>
          <Button variant="outline" size="sm" className="mt-1 border-warning-200 text-warning-700 hover:bg-warning-50">Complete Now</Button>
        </div>
      </Card>
      
      <div className="flex justify-center pt-4 pb-12">
         <Button size="lg" className="py-8 px-12 text-xl bg-medical-700 hover:bg-medical-800 w-full sm:w-auto" onClick={() => navigate('/patient/documents')}>
            Confirm History <Check className="w-6 h-6 ml-2" />
         </Button>
      </div>
    </div>
  );



  if (!state.consent.granted) {
    return <Navigate to="/patient/consent" replace />;
  }

  return (
    <div className="min-h-[80vh] flex flex-col">
      <JourneyProgress currentStep={3} />

      {/* State Renderer */}
      <div className="flex-1">
         {currentStep === 'PATIENT_INFO' && renderPatientInfo()}
         {currentStep === 'CHIEF_COMPLAINT' && renderChiefComplaint()}
         {currentStep === 'AI_UNDERSTANDING' && renderAIUnderstanding()}
         {currentStep === 'ADAPTIVE_QUESTIONS' && renderAdaptiveQuestions()}
         {currentStep === 'REVIEW_HISTORY' && renderReviewHistory()}
      </div>
    </div>
  )
}

