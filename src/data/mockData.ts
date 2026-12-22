// ============================================================
// src/data/mockData.ts
// Central re-export hub for all mock demo data.
// All information is completely fictional — demo only.
// ============================================================

export * from "./patients";
export * from "./doctors";
export * from "./documents";

// ─── BACKWARD-COMPATIBLE ALIASES ────────────────────────────────────────────
// These exist so old imports (mockPatients, mockDoctors, mockOcrResults, etc.)
// continue to work without changes to existing components.

import { mockPatientList } from "./patients";
import { mockDoctorList } from "./doctors";
import { mockDocumentList } from "./documents";

// Used by DoctorPatients.tsx and DoctorDashboard.tsx (old shape)
export type MockPatientRecord = {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  contact: string;
  status: "Waiting" | "In Review" | "Ready" | "Completed" | "Priority";
  chiefComplaint: string;
  pmh: string;
  medications: { name: string; details: string; source: string }[];
  allergies: { name: string; source: string }[];
  redFlags: string[];
  completeness: number;
};

export const mockPatients: MockPatientRecord[] = mockPatientList.map(p => ({
  id: p.id,
  name: p.name,
  age: p.age,
  gender: p.gender,
  bloodGroup: p.bloodGroup,
  contact: p.contact,
  status: p.status,
  chiefComplaint: p.chiefComplaint,
  pmh: p.pmh,
  medications: p.medications,
  allergies: p.allergies,
  redFlags: p.redFlags,
  completeness: p.completeness,
}));

// Used by LoginPage.tsx — passes all profile data to AuthContext
export const mockDoctors = mockDoctorList.map(d => ({
  id: d.id,
  name: d.name,
  role: d.role,
  department: d.department,
  specialisation: d.specialisation,
  qualification: d.qualification,
  experience: d.experience,
  languages: d.languages,
  availability: d.availability,
  consultationStatus: d.consultationStatus,
  bio: d.bio,
  password: d.password,
}));

// Used by HealthJourney.tsx (old OCR shape)
export const mockOcrResults = mockDocumentList.map(doc => ({
  id: doc.id,
  type: doc.type,
  date: doc.date,
  doctor: doc.doctor,
  lab: doc.lab,
  hospital: doc.hospital,
  extractedFields: doc.extractedFields,
}));

// Legacy single-patient used by some older components
export const mockPatient = {
  id: "MK-1001",
  name: "Aarav Mehta",
  age: 42,
  gender: "Male",
  bloodGroup: "O+",
  contact: "+91 98100 11001",
  currentComplaint: "Abdominal pain for 3 days, localised to lower right abdomen",
  pastHistory: ["Type 2 Diabetes (2019)", "Hypertension (2021)"],
  medication: ["Metformin 500 mg (Twice daily)", "Amlodipine 5 mg (Once daily)"],
  allergy: ["Penicillin (Severe rash)"],
  previousInvestigation: ["HbA1c: 8.4% (Aug 2026)", "BP: 138/88 mmHg (Last week)"],
  redFlags: [],
};

// Legacy timeline used by HealthJourney fallback
export const mockTimeline = mockPatientList[0].timeline;

// Helper: get all documents for a patient
export function getDocumentsForPatient(patientId: string) {
  return mockDocumentList.filter(d => d.patientId === patientId);
}

// Helper: get full patient record by ID
export function getPatientById(patientId: string) {
  return mockPatientList.find(p => p.id === patientId) ?? null;
}

// Helper: get doctor by ID
export function getDoctorById(doctorId: string) {
  return mockDoctorList.find(d => d.id === doctorId) ?? null;
}
