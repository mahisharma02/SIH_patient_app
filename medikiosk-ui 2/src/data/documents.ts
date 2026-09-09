// ============================================================
// MOCK DOCUMENT DATA — DEMO ONLY
// All document data is completely fictional demo information.
// ============================================================

export interface MockDocumentRecord {
  id: string;
  patientId: string;
  type: "Prescription" | "Lab Report" | "Discharge Summary" | "Imaging Report" | "Therapy Summary";
  date: string;
  doctor?: string;
  lab?: string;
  hospital?: string;
  extractedFields: { label: string; value: string; confidence: number }[];
}

export const mockDocumentList: MockDocumentRecord[] = [
  // ─── MK-1001: Aarav Mehta ────────────────────────────────────────────────
  {
    id: "DOC-2001",
    patientId: "MK-1001",
    type: "Lab Report",
    date: "05 August 2026",
    lab: "Metropolis Health Labs",
    extractedFields: [
      { label: "Investigation", value: "HbA1c", confidence: 99 },
      { label: "Value", value: "8.4%", confidence: 97 },
      { label: "Reference Range", value: "< 5.7% (Normal)", confidence: 95 },
      { label: "Interpretation", value: "Suboptimal glycaemic control", confidence: 88 },
    ],
  },
  {
    id: "DOC-2002",
    patientId: "MK-1001",
    type: "Prescription",
    date: "10 June 2026",
    doctor: "Dr. A. Gupta",
    extractedFields: [
      { label: "Medication", value: "Metformin", confidence: 98 },
      { label: "Dosage", value: "500 mg", confidence: 97 },
      { label: "Frequency", value: "Twice daily", confidence: 96 },
      { label: "Diagnosis", value: "Type 2 Diabetes", confidence: 80 },
    ],
  },

  // ─── MK-1002: Priya Nair ─────────────────────────────────────────────────
  {
    id: "DOC-2003",
    patientId: "MK-1002",
    type: "Lab Report",
    date: "18 July 2026",
    lab: "SRL Diagnostics",
    extractedFields: [
      { label: "Investigation", value: "TSH (Thyroid Stimulating Hormone)", confidence: 99 },
      { label: "Value", value: "3.8 µIU/mL", confidence: 96 },
      { label: "Reference Range", value: "0.5 – 4.5 µIU/mL", confidence: 95 },
      { label: "Status", value: "Within normal range", confidence: 92 },
    ],
  },

  // ─── MK-1004: Sunita Rao ─────────────────────────────────────────────────
  {
    id: "DOC-2004",
    patientId: "MK-1004",
    type: "Imaging Report",
    date: "01 August 2023",
    lab: "Medanta Imaging Centre",
    extractedFields: [
      { label: "Investigation", value: "MRI Lumbar Spine", confidence: 99 },
      { label: "Findings", value: "Disc herniation L4-L5 with left-sided nerve root compression", confidence: 94 },
      { label: "Level", value: "L4-L5", confidence: 98 },
      { label: "Impression", value: "Left postero-lateral disc prolapse", confidence: 91 },
    ],
  },

  // ─── MK-1005: Vikram Joshi ───────────────────────────────────────────────
  {
    id: "DOC-2005",
    patientId: "MK-1005",
    type: "Lab Report",
    date: "15 March 2025",
    lab: "Thyrocare",
    extractedFields: [
      { label: "Investigation", value: "HbA1c", confidence: 99 },
      { label: "Value", value: "7.2%", confidence: 97 },
      { label: "Reference Range", value: "< 5.7% (Normal)", confidence: 95 },
      { label: "Interpretation", value: "Fair glycaemic control", confidence: 86 },
    ],
  },

  // ─── MK-1006: Deepa Krishnan ─────────────────────────────────────────────
  {
    id: "DOC-2006",
    patientId: "MK-1006",
    type: "Lab Report",
    date: "15 August 2026",
    lab: "Lal PathLabs",
    extractedFields: [
      { label: "Investigation", value: "Complete Blood Count (CBC)", confidence: 99 },
      { label: "Haemoglobin", value: "9.2 g/dL", confidence: 97 },
      { label: "MCV", value: "68 fL (Low)", confidence: 95 },
      { label: "Ferritin", value: "6 ng/mL (Low)", confidence: 94 },
      { label: "Impression", value: "Iron deficiency anaemia", confidence: 91 },
    ],
  },

  // ─── MK-1007: Arjun Pillai (Priority) ────────────────────────────────────
  {
    id: "DOC-2007",
    patientId: "MK-1007",
    type: "Lab Report",
    date: "10 November 2025",
    lab: "Apollo Diagnostics",
    extractedFields: [
      { label: "Investigation", value: "Lipid Profile", confidence: 99 },
      { label: "Total Cholesterol", value: "218 mg/dL (Borderline)", confidence: 96 },
      { label: "LDL Cholesterol", value: "142 mg/dL (Elevated)", confidence: 97 },
      { label: "HDL Cholesterol", value: "38 mg/dL (Low)", confidence: 95 },
      { label: "Triglycerides", value: "188 mg/dL (Borderline)", confidence: 94 },
    ],
  },

  // ─── MK-1009: Santosh Patil ──────────────────────────────────────────────
  {
    id: "DOC-2008",
    patientId: "MK-1009",
    type: "Discharge Summary",
    date: "20 September 2022",
    hospital: "City Gastro Hospital",
    extractedFields: [
      { label: "Diagnosis", value: "Reflux Oesophagitis — Grade A", confidence: 90 },
      { label: "Procedure", value: "Endoscopy", confidence: 88 },
      { label: "Medication on Discharge", value: "Pantoprazole 40 mg once daily", confidence: 92 },
      { label: "Duration", value: "8 weeks, followed by review", confidence: 85 },
    ],
  },

  // ─── MK-1010: Kavitha Sundaram ───────────────────────────────────────────
  {
    id: "DOC-2009",
    patientId: "MK-1010",
    type: "Therapy Summary",
    date: "12 May 2026",
    hospital: "NIA AYUSH Centre",
    extractedFields: [
      { label: "Therapy", value: "Panchakarma (Virechana + Shirodhara)", confidence: 95 },
      { label: "Duration", value: "5 days inpatient", confidence: 99 },
      { label: "Response", value: "Good — improved digestion, reduced stiffness", confidence: 87 },
      { label: "Follow-up", value: "After 3 months", confidence: 92 },
    ],
  },
];
