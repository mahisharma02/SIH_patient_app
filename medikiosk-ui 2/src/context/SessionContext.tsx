import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../lib/translations';
import type { Language, TranslationKey } from '../lib/translations';

export type TextSize = 'normal' | 'large' | 'xlarge';

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  redFlags?: string[];
}

export interface DocumentInfo {
  id: string;
  type: string;
  date: string;
  extractedData: Record<string, string>;
}

export interface TimelineEvent {
  year: string;
  title: string;
  description?: string;
  isCurrent?: boolean;
}

export interface SessionState {
  language: Language;
  accessibility: {
    textSize: TextSize;
    highContrast: boolean;
    audioAssistance: boolean;
  };
  patient: Patient | null;
  consent: {
    granted: boolean;
    timestamp: string | null;
  };
  consultationType: 'General' | 'AYUSH' | null;
  
  // New unified flow state
  selectedDoctorId: string | null;
  selectedDoctorName: string | null;
  selectedDoctorSpecialization: string | null;
  clinicalHistory: {
    chiefComplaint: string;
    hpi: string[];
    pmh: string;
    medications: { name: string, details: string, source: string }[];
    allergies: { name: string, source: string }[];
    family: string;
    missing: string[];
    completeness: number;
  };
  
  ayushHistory: Record<string, Record<string, any>>;
  documents: DocumentInfo[];
  healthJourney: TimelineEvent[];
  verification: {
    status: 'DRAFT' | 'VERIFIED' | 'CONSULTATION';
    verifiedBy?: string;
    timestamp?: string;
  };
}

interface SessionContextType {
  state: SessionState;
  setLanguage: (lang: Language) => void;
  setTextSize: (size: TextSize) => void;
  setHighContrast: (enabled: boolean) => void;
  setAudioAssistance: (enabled: boolean) => void;
  setAccessibility: (config: Partial<SessionState['accessibility']>) => void;
  setPatient: (patient: Patient | null) => void;
  setConsent: (granted: boolean) => void;
  setConsultationType: (type: 'General' | 'AYUSH' | null) => void;
  setSelectedDoctor: (doctorId: string | null, doctorName: string | null, doctorSpecialization: string | null) => void;
  setClinicalHistory: (history: Partial<SessionState['clinicalHistory']>) => void;
  setAyushHistory: (history: SessionState['ayushHistory']) => void;
  addDocument: (doc: DocumentInfo) => void;
  addToJourney: (event: TimelineEvent) => void;
  setVerificationStatus: (status: 'DRAFT' | 'VERIFIED' | 'CONSULTATION', doctorName?: string) => void;
  loadDemoScenario: (isRedFlag?: boolean) => void;
  resetSession: () => void;
  t: (key: TranslationKey) => string;
}

const defaultState: SessionState = {
  language: 'en',
  accessibility: {
    textSize: 'normal',
    highContrast: false,
    audioAssistance: false,
  },
  patient: null,
  consent: {
    granted: false,
    timestamp: null,
  },
  consultationType: null,
  selectedDoctorId: null,
  selectedDoctorName: null,
  selectedDoctorSpecialization: null,
  clinicalHistory: {
    chiefComplaint: '',
    hpi: [],
    pmh: '',
    medications: [],
    allergies: [],
    family: '',
    missing: [],
    completeness: 0,
  },
  ayushHistory: {},
  documents: [],
  healthJourney: [],
  verification: {
    status: 'DRAFT',
  }
};

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  // Try to load from localStorage
  const [state, setState] = useState<SessionState>(() => {
    const saved = localStorage.getItem('medikiosk_session_v2');
    return saved ? JSON.parse(saved) : defaultState;
  });

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('medikiosk_session_v2', JSON.stringify(state));
  }, [state]);

  const setLanguage = (lang: Language) => setState(s => ({ ...s, language: lang }));
  const setTextSize = (size: TextSize) => setState(s => ({ ...s, accessibility: { ...s.accessibility, textSize: size } }));
  const setHighContrast = (enabled: boolean) => setState(s => ({ ...s, accessibility: { ...s.accessibility, highContrast: enabled } }));
  const setAudioAssistance = (enabled: boolean) => setState(s => ({ ...s, accessibility: { ...s.accessibility, audioAssistance: enabled } }));
  const setAccessibility = (config: Partial<SessionState['accessibility']>) => setState(s => ({ ...s, accessibility: { ...s.accessibility, ...config } }));
  const setPatient = (patient: Patient | null) => setState(s => ({ ...s, patient }));
  const setConsent = (granted: boolean) => setState(s => ({ 
    ...s, 
    consent: { granted, timestamp: granted ? new Date().toISOString() : null } 
  }));
  const setConsultationType = (type: 'General' | 'AYUSH' | null) => setState(s => ({ ...s, consultationType: type }));
  const setSelectedDoctor = (doctorId: string | null, doctorName: string | null, doctorSpecialization: string | null) => setState(s => ({ ...s, selectedDoctorId: doctorId, selectedDoctorName: doctorName, selectedDoctorSpecialization: doctorSpecialization }));
  
  const setClinicalHistory = (history: Partial<SessionState['clinicalHistory']>) => setState(s => ({
    ...s,
    clinicalHistory: { ...s.clinicalHistory, ...history }
  }));

  const setAyushHistory = (history: SessionState['ayushHistory']) => setState(s => ({ ...s, ayushHistory: history }));
  
  const addDocument = (doc: DocumentInfo) => setState(s => {
     // Prevent duplicates for demo
     if (s.documents.some(d => d.id === doc.id)) return s;
     return { ...s, documents: [...s.documents, doc] };
  });

  const addToJourney = (event: TimelineEvent) => setState(s => {
    if (s.healthJourney.some(e => e.title === event.title && e.year === event.year)) return s;
    return { ...s, healthJourney: [...s.healthJourney, event] };
  });

  const setVerificationStatus = (status: 'DRAFT' | 'VERIFIED' | 'CONSULTATION', doctorName?: string) => setState(s => ({
    ...s,
    verification: {
      status,
      verifiedBy: doctorName || s.verification.verifiedBy,
      timestamp: status === 'VERIFIED' ? new Date().toISOString() : s.verification.timestamp
    }
  }));

  const resetSession = () => setState(defaultState);

  const loadDemoScenario = (isRedFlag = false) => {
    const demoState: SessionState = {
      ...defaultState,
      patient: {
        id: 'MK-0247',
        name: 'Rahul Sharma',
        age: 42,
        gender: 'Male',
        redFlags: isRedFlag ? ['Severe chest pain', 'Shortness of breath'] : []
      },
      consent: {
        granted: true,
        timestamp: new Date().toISOString()
      },
      consultationType: 'General',
      clinicalHistory: {
        chiefComplaint: isRedFlag ? 'Severe chest pain and shortness of breath' : 'Abdominal pain for 3 days',
        hpi: isRedFlag ? ['Onset 2 hours ago', 'Radiating to left arm', 'Diaphoretic'] : ['Intermittent, worse after meals', 'Moderate severity', 'Associated nausea', 'No reported fever'],
        pmh: 'Type 2 Diabetes (Diagnosed 2019)\nHypertension (Diagnosed 2021)',
        medications: [
          { name: 'Metformin', details: '500 mg twice daily', source: 'Prescription' },
          { name: 'Amlodipine', details: '5 mg once daily', source: 'Patient' }
        ],
        allergies: [
          { name: 'Penicillin', source: 'Record' }
        ],
        family: 'Father: Hypertension\nMother: Type 2 Diabetes',
        missing: ['Surgical history', 'Smoking status'],
        completeness: 82,
      },
      documents: [
        { id: 'doc1', type: 'Prescription', date: '12 Aug 2026', extractedData: { 'Diagnosis': 'Type 2 Diabetes', 'Medication': 'Metformin', 'Dosage': '500 mg', 'Frequency': 'Twice daily' } },
        { id: 'doc2', type: 'Lab Report', date: '05 Aug 2026', extractedData: { 'Investigation': 'HbA1c', 'Value': '8.4%', 'Status': 'Above range' } },
        { id: 'doc3', type: 'Discharge Summary', date: '20 Jul 2026', extractedData: { 'Diagnosis': 'Acute gastritis', 'Procedure': 'Medical management' } }
      ],
      healthJourney: [
        { year: '2019', title: 'Diagnosis', description: 'Diagnosed with Type 2 Diabetes' },
        { year: '2021', title: 'Medication Started', description: 'Started on Hypertension medication' },
        { year: '2026', title: 'Current Consultation', description: isRedFlag ? 'Emergency triage active' : 'Pre-consultation complete', isCurrent: true }
      ]
    };
    setState(demoState);
  };

  const t = (key: TranslationKey): string => {
    return translations[state.language][key] || translations.en[key] || key;
  };

  return (
    <SessionContext.Provider value={{
      state,
      setLanguage,
      setTextSize,
      setHighContrast,
      setAudioAssistance,
      setAccessibility,
      setPatient,
      setConsent,
      setConsultationType,
      setSelectedDoctor,
      setClinicalHistory,
      setAyushHistory,
      addDocument,
      addToJourney,
      setVerificationStatus,
      loadDemoScenario,
      resetSession,
      t
    }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}
