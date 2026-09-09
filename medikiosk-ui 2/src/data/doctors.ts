// ============================================================
// MOCK DOCTOR DATA — DEMO ONLY
// All names, IDs, credentials are completely fictional.
// Do NOT use real personal information, phone numbers,
// email addresses, registration numbers, or credentials.
// ============================================================

export type DoctorAvailability = "Available" | "Busy" | "Offline"
export type DoctorConsultationType = "General" | "AYUSH"

export interface MockDoctor {
  id: string
  name: string
  role: string
  specialisation: string
  department: string
  qualification: string
  experience: string
  languages: string[]
  consultationTypes: DoctorConsultationType[]
  availability: DoctorAvailability
  consultationStatus: string
  bio: string
  /** Demo password only — never use real passwords */
  password: string
}

export const mockDoctorList: MockDoctor[] = [
  {
    id: "DOC-001",
    name: "Dr. Ananya Sharma",
    role: "General Physician",
    specialisation: "General Medicine",
    department: "General Medicine",
    qualification: "MBBS, MD (Internal Medicine)",
    experience: "8 years",
    languages: ["English", "Hindi"],
    consultationTypes: ["General"],
    availability: "Available",
    consultationStatus: "Accepting Patients",
    bio: "Dr. Ananya Sharma is an experienced general physician specialising in primary care and internal medicine. She focuses on evidence-based clinical assessments and comprehensive patient histories, ensuring every patient receives thorough and personalised care.",
    password: "demo123",
  },
  {
    id: "DOC-002",
    name: "Dr. Vikram Rao",
    role: "Ayurveda Physician",
    specialisation: "Panchakarma & Kayachikitsa",
    department: "Ayurveda",
    qualification: "BAMS, MD (Ayurveda)",
    experience: "12 years",
    languages: ["English", "Hindi", "Kannada"],
    consultationTypes: ["AYUSH"],
    availability: "Available",
    consultationStatus: "Accepting Patients",
    bio: "Dr. Vikram Rao is a renowned Ayurveda physician with over 12 years of experience in traditional Indian medicine. He specialises in Panchakarma detoxification therapies and Kayachikitsa (general Ayurvedic medicine), integrating Prakriti analysis into every consultation for holistic treatment.",
    password: "demo123",
  },
  {
    id: "DOC-003",
    name: "Dr. Meera Kapoor",
    role: "Family Medicine Physician",
    specialisation: "Family & Preventive Medicine",
    department: "General Medicine",
    qualification: "MBBS, DNB (Family Medicine)",
    experience: "6 years",
    languages: ["English", "Hindi", "Punjabi"],
    consultationTypes: ["General"],
    availability: "Busy",
    consultationStatus: "Limited Availability",
    bio: "Dr. Meera Kapoor is a compassionate family medicine physician who provides continuous, comprehensive care to patients of all ages. She emphasises preventive healthcare and chronic disease management, and is known for her patient-friendly communication across multiple languages.",
    password: "demo123",
  },
  {
    id: "DOC-004",
    name: "Dr. Arjun Menon",
    role: "Ayurveda Surgeon",
    specialisation: "Shalya Tantra (Ayurvedic Surgery)",
    department: "Ayurveda",
    qualification: "BAMS, MS (Shalya Tantra)",
    experience: "10 years",
    languages: ["English", "Malayalam", "Hindi"],
    consultationTypes: ["AYUSH"],
    availability: "Available",
    consultationStatus: "Accepting Patients",
    bio: "Dr. Arjun Menon is a skilled Ayurvedic surgeon specialising in Shalya Tantra — the ancient surgical discipline of Ayurveda. With a decade of experience, he integrates classical Ayurvedic surgical principles with modern diagnostic approaches, and has managed a wide range of anorectal and wound-healing conditions.",
    password: "demo123",
  },
  {
    id: "DOC-005",
    name: "Dr. Neha Gupta",
    role: "Pulmonologist",
    specialisation: "Respiratory & Sleep Medicine",
    department: "General Medicine",
    qualification: "MBBS, MD (Pulmonology), DM (Respiratory Medicine)",
    experience: "9 years",
    languages: ["English", "Hindi"],
    consultationTypes: ["General"],
    availability: "Offline",
    consultationStatus: "Not Available Today",
    bio: "Dr. Neha Gupta is a highly qualified pulmonologist with expertise in respiratory diseases including asthma, COPD, interstitial lung disease, and sleep-disordered breathing. She uses advanced spirometry and imaging to deliver precise diagnoses and tailored treatment plans.",
    password: "demo123",
  },
]

// ── Lookup helpers ────────────────────────────────────────────────────────────

export function getDoctorById(id: string): MockDoctor | undefined {
  return mockDoctorList.find(d => d.id === id)
}
