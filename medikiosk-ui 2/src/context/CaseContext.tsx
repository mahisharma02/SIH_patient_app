import React, { createContext, useContext, useState, useEffect } from 'react';
import { generateCaseId } from '../data/cases';
import type { PatientCase } from '../data/cases';


interface CaseContextType {
  cases: PatientCase[];
  submitCase: (
    patientId: string, 
    patientName: string, 
    doctorId: string, 
    doctorName: string, 
    doctorSpecialization: string,
    consultationType: "General" | "AYUSH"
  ) => void;
  getAssignedCases: (doctorId: string) => PatientCase[];
  getPatientCase: (patientId: string) => PatientCase | undefined;
  updateCaseStatus: (caseId: string, status: PatientCase["status"]) => void;
  clearPatientCases: (patientId: string) => void; // Optional utility
}

const CaseContext = createContext<CaseContextType | undefined>(undefined);

export function CaseProvider({ children }: { children: React.ReactNode }) {
  const [cases, setCases] = useState<PatientCase[]>(() => {
    const saved = localStorage.getItem('medikiosk_cases_v1');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('medikiosk_cases_v1', JSON.stringify(cases));
  }, [cases]);

  const submitCase = (
    patientId: string, 
    patientName: string, 
    doctorId: string, 
    doctorName: string, 
    doctorSpecialization: string,
    consultationType: "General" | "AYUSH"
  ) => {
    setCases(prev => {
      // Remove any existing case for this patient to keep demo simple
      const filtered = prev.filter(c => c.patientId !== patientId);
      const newCase: PatientCase = {
        id: generateCaseId(),
        patientId,
        patientName,
        doctorId,
        doctorName,
        doctorSpecialization,
        consultationType,
        status: "WAITING_FOR_DOCTOR",
        submittedAt: new Date().toISOString()
      };
      return [...filtered, newCase];
    });
  };

  const getAssignedCases = (doctorId: string) => {
    return cases.filter(c => c.doctorId === doctorId);
  };

  const getPatientCase = (patientId: string) => {
    return cases.find(c => c.patientId === patientId);
  };

  const updateCaseStatus = (caseId: string, status: PatientCase["status"]) => {
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, status } : c));
  };

  const clearPatientCases = (patientId: string) => {
    setCases(prev => prev.filter(c => c.patientId !== patientId));
  };

  return (
    <CaseContext.Provider value={{
      cases,
      submitCase,
      getAssignedCases,
      getPatientCase,
      updateCaseStatus,
      clearPatientCases
    }}>
      {children}
    </CaseContext.Provider>
  );
}

export function useCases() {
  const context = useContext(CaseContext);
  if (context === undefined) {
    throw new Error('useCases must be used within a CaseProvider');
  }
  return context;
}
