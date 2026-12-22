// ============================================================
// MOCK CASE ASSIGNMENT DATA
// Frontend-only state simulation for doctor-patient handoff.
// ============================================================

export type CaseStatus = 
  | "DRAFT" 
  | "WAITING_FOR_DOCTOR" 
  | "IN_REVIEW" 
  | "VERIFIED" 
  | "CONSULTATION_STARTED" 
  | "COMPLETED";

export interface PatientCase {
  id: string;
  patientId: string;
  patientName: string; // denormalized for easy listing
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  consultationType: "General" | "AYUSH";
  status: CaseStatus;
  submittedAt: string;
}

// Helper to generate a random case ID
export function generateCaseId() {
  return `CASE-${Math.floor(1000 + Math.random() * 9000)}`;
}
