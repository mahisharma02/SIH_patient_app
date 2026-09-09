// ============================================================
// MOCK PATIENT DATA — DEMO ONLY
// All names, IDs, medical data are completely fictional.
// Do NOT use real personal information.
// ============================================================

export type ConsultationType = "General" | "AYUSH";
export type PatientStatus = "Waiting" | "In Review" | "Ready" | "Completed" | "Priority";

export interface MockMedication {
  name: string;
  details: string;
  source: string;
}

export interface MockAllergy {
  name: string;
  source: string;
}

export interface MockTimelineEvent {
  id: number;
  year: string;
  date: string;
  type: string;
  title: string;
  description: string;
  sourceDocId: string | null;
}

export interface MockDocument {
  id: string;
  patientId: string;
  type: string;
  date: string;
  doctor?: string;
  lab?: string;
  hospital?: string;
  extractedFields: { label: string; value: string; confidence: number }[];
}

export interface AyushData {
  prakriti: string;
  vikriti: string;
  sara: string;
  samhanana: string;
  pramana: string;
  satmya: string;
  sattva: string;
  aharaShakti: string;
  vyayamaShakti: string;
  vaya: string;
  aharaVihara: string;
}

export interface MockPatient {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  contact: string;
  status: PatientStatus;
  consultationType: ConsultationType;
  chiefComplaint: string;
  hpi: string[];
  pmh: string;
  medications: MockMedication[];
  allergies: MockAllergy[];
  familyHistory: string;
  personalHistory: string;
  rosPositive: string[];
  redFlags: string[];
  completeness: number;
  timeline: MockTimelineEvent[];
  documentIds: string[];
  ayushData?: AyushData;
}

// ─── PATIENT RECORDS ──────────────────────────────────────────────────────────

export const mockPatientList: MockPatient[] = [
  // ── MK-1001: Aarav Mehta — Abdominal pain, General, Ready ─────────────────
  {
    id: "MK-1001",
    name: "Aarav Mehta",
    age: 42,
    gender: "Male",
    bloodGroup: "O+",
    contact: "+91 98100 11001",
    status: "Ready",
    consultationType: "General",
    chiefComplaint: "Abdominal pain for 3 days, localised to lower right abdomen",
    hpi: [
      "Intermittent, cramping in nature",
      "Worsens after meals",
      "Associated mild nausea, no vomiting",
      "No fever, no diarrhoea",
    ],
    pmh: "Type 2 Diabetes (Diagnosed 2019)\nHypertension (Diagnosed 2021)",
    medications: [
      { name: "Metformin", details: "500 mg twice daily", source: "Prescription" },
      { name: "Amlodipine", details: "5 mg once daily", source: "Patient" },
    ],
    allergies: [{ name: "Penicillin", source: "Record" }],
    familyHistory: "Father: Hypertension\nMother: Type 2 Diabetes",
    personalHistory: "Non-smoker, occasional alcohol, sedentary work",
    rosPositive: ["Nausea", "Loss of appetite"],
    redFlags: [],
    completeness: 85,
    timeline: [
      { id: 1, year: "2019", date: "10 Nov 2019", type: "Diagnosis", title: "Type 2 Diabetes Diagnosed", description: "Routine check-up revealed elevated fasting blood sugar.", sourceDocId: null },
      { id: 2, year: "2021", date: "15 May 2021", type: "Medication Started", title: "Amlodipine Added", description: "Antihypertensive added for newly diagnosed hypertension.", sourceDocId: null },
      { id: 3, year: "2024", date: "10 Mar 2024", type: "Lab Investigation", title: "HbA1c: 7.8%", description: "Annual diabetic profile review.", sourceDocId: null },
      { id: 4, year: "2026", date: "05 Aug 2026", type: "Lab Report", title: "HbA1c: 8.4%", description: "HbA1c slightly elevated. Medication reviewed.", sourceDocId: "DOC-2001" },
      { id: 5, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Abdominal pain × 3 days", description: "Present visit for lower abdominal discomfort.", sourceDocId: null },
    ],
    documentIds: ["DOC-2001", "DOC-2002"],
  },

  // ── MK-1002: Priya Nair — Headache, AYUSH, In Review ─────────────────────
  {
    id: "MK-1002",
    name: "Priya Nair",
    age: 35,
    gender: "Female",
    bloodGroup: "A+",
    contact: "+91 98100 11002",
    status: "In Review",
    consultationType: "AYUSH",
    chiefComplaint: "Recurring migraine-like headaches for 2 weeks",
    hpi: [
      "Pulsating pain, unilateral (right side)",
      "Severity 7/10, lasting 4–6 hours",
      "Accompanied by photophobia and nausea",
      "Triggered by stress and irregular sleep",
    ],
    pmh: "Migraine (Diagnosed 2018)\nHypothyroidism (Diagnosed 2020)",
    medications: [
      { name: "Levothyroxine", details: "50 mcg once daily (morning)", source: "Prescription" },
    ],
    allergies: [],
    familyHistory: "Mother: Migraine\nMaternal aunt: Thyroid disorder",
    personalHistory: "Non-smoker, no alcohol, office professional with high stress",
    rosPositive: ["Photophobia", "Nausea", "Fatigue", "Disturbed sleep"],
    redFlags: [],
    completeness: 75,
    timeline: [
      { id: 1, year: "2018", date: "02 Mar 2018", type: "Diagnosis", title: "Migraine Diagnosed", description: "Neurologist confirmed classic migraine.", sourceDocId: null },
      { id: 2, year: "2020", date: "18 Jun 2020", type: "Diagnosis", title: "Hypothyroidism Detected", description: "TSH elevated on routine blood test.", sourceDocId: null },
      { id: 3, year: "2023", date: "22 Jan 2023", type: "Prescription", title: "Levothyroxine 50 mcg", description: "Thyroid hormone replacement started.", sourceDocId: null },
      { id: 4, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Recurring headaches × 2 weeks", description: "AYUSH consultation for headache management.", sourceDocId: null },
    ],
    documentIds: ["DOC-2003"],
    ayushData: {
      prakriti: "Vata-Pitta",
      vikriti: "Pitta aggravated",
      sara: "Madhyama (Medium)",
      samhanana: "Madhyama",
      pramana: "Madhyama",
      satmya: "Sarvarasa (all tastes acceptable)",
      sattva: "Madhyama",
      aharaShakti: "Abhyavaharana Shakti: Madhyama; Jarana Shakti: Madhyama",
      vyayamaShakti: "Hina (Low — physical exertion avoided due to headache)",
      vaya: "Yuva (Young adult, 35 years)",
      aharaVihara: "Irregular meal timings; excessive screen time; late-night sleep pattern; spicy food intake high",
    },
  },

  // ── MK-1003: Rohan Verma — Cough and fever, General, Waiting ─────────────
  {
    id: "MK-1003",
    name: "Rohan Verma",
    age: 58,
    gender: "Male",
    bloodGroup: "B+",
    contact: "+91 98100 11003",
    status: "Waiting",
    consultationType: "General",
    chiefComplaint: "Productive cough with mild fever for 5 days",
    hpi: [
      "Cough productive — yellowish sputum",
      "Fever up to 38.3°C, chills present",
      "Mild chest discomfort on deep inspiration",
      "No haemoptysis, no breathlessness at rest",
    ],
    pmh: "Chronic Obstructive Pulmonary Disease (COPD, 2017)\nHypertension (2015)",
    medications: [
      { name: "Tiotropium", details: "18 mcg inhaler once daily", source: "Prescription" },
      { name: "Telmisartan", details: "40 mg once daily", source: "Prescription" },
    ],
    allergies: [{ name: "Aspirin", source: "Patient" }],
    familyHistory: "Father: COPD (smoker)\nSibling: Asthma",
    personalHistory: "Ex-smoker (20 pack-years, quit 2017)",
    rosPositive: ["Cough", "Fever", "Chest discomfort"],
    redFlags: [],
    completeness: 78,
    timeline: [
      { id: 1, year: "2015", date: "08 Apr 2015", type: "Diagnosis", title: "Hypertension Diagnosed", description: "BP consistently elevated. Antihypertensive started.", sourceDocId: null },
      { id: 2, year: "2017", date: "20 Sep 2017", type: "Diagnosis", title: "COPD Diagnosed", description: "Spirometry confirmed moderate COPD. Inhaler therapy started.", sourceDocId: null },
      { id: 3, year: "2025", date: "14 Dec 2025", type: "Lab Report", title: "Chest X-Ray: No Active Disease", description: "Annual review — lungs clear.", sourceDocId: null },
      { id: 4, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Productive cough × 5 days", description: "Possible acute exacerbation of COPD.", sourceDocId: null },
    ],
    documentIds: [],
  },

  // ── MK-1004: Sunita Rao — Back pain, General, Completed ──────────────────
  {
    id: "MK-1004",
    name: "Sunita Rao",
    age: 48,
    gender: "Female",
    bloodGroup: "AB+",
    contact: "+91 98100 11004",
    status: "Completed",
    consultationType: "General",
    chiefComplaint: "Lower back pain radiating to the left leg for 3 weeks",
    hpi: [
      "Dull aching pain in lumbar region",
      "Radiates to left leg up to the knee",
      "Worsens on prolonged sitting or bending",
      "Paraesthesia (tingling) in left foot",
    ],
    pmh: "Lumbar disc disease (L4-L5, 2023)\nObesity (BMI 32)",
    medications: [
      { name: "Diclofenac", details: "50 mg twice daily (as needed)", source: "Prescription" },
      { name: "Rabeprazole", details: "20 mg once daily (gastroprotection)", source: "Prescription" },
    ],
    allergies: [],
    familyHistory: "Not provided",
    personalHistory: "Homemaker, minimal physical activity, BMI 32",
    rosPositive: ["Back pain", "Radiculopathy", "Paraesthesia"],
    redFlags: [],
    completeness: 90,
    timeline: [
      { id: 1, year: "2023", date: "05 Jul 2023", type: "Diagnosis", title: "Lumbar Disc Disease (L4-L5)", description: "MRI confirmed disc herniation at L4-L5.", sourceDocId: null },
      { id: 2, year: "2023", date: "01 Aug 2023", type: "Lab Investigation", title: "MRI Lumbar Spine", description: "Disc herniation L4-L5 with nerve root compression.", sourceDocId: "DOC-2004" },
      { id: 3, year: "2024", date: "10 Feb 2024", type: "Prescription", title: "Diclofenac 50 mg course", description: "NSAID prescribed for acute episode.", sourceDocId: null },
      { id: 4, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Recurring back pain × 3 weeks", description: "Recurrent episode with radiation.", sourceDocId: null },
    ],
    documentIds: ["DOC-2004"],
  },

  // ── MK-1005: Vikram Joshi — Joint pain, AYUSH, Ready ─────────────────────
  {
    id: "MK-1005",
    name: "Vikram Joshi",
    age: 64,
    gender: "Male",
    bloodGroup: "O-",
    contact: "+91 98100 11005",
    status: "Ready",
    consultationType: "AYUSH",
    chiefComplaint: "Bilateral knee pain and morning stiffness for 6 months",
    hpi: [
      "Stiffness lasting >30 minutes in the morning",
      "Bilateral knee swelling, worse in cold weather",
      "Gradual worsening over past 6 months",
      "Difficulty climbing stairs and squatting",
    ],
    pmh: "Osteoarthritis (Diagnosed 2020)\nType 2 Diabetes (Diagnosed 2016)",
    medications: [
      { name: "Metformin", details: "1000 mg twice daily", source: "Prescription" },
      { name: "Glucosamine", details: "500 mg three times daily", source: "Patient (self-started)" },
    ],
    allergies: [{ name: "Sulfonamides", source: "Patient" }],
    familyHistory: "Mother: Rheumatoid arthritis\nFather: Type 2 Diabetes",
    personalHistory: "Retired teacher, mild physical activity, vegetarian",
    rosPositive: ["Joint pain", "Morning stiffness", "Swelling", "Fatigue"],
    redFlags: [],
    completeness: 80,
    timeline: [
      { id: 1, year: "2016", date: "12 Jun 2016", type: "Diagnosis", title: "Type 2 Diabetes", description: "Diagnosed at annual check-up.", sourceDocId: null },
      { id: 2, year: "2020", date: "28 Jan 2020", type: "Diagnosis", title: "Osteoarthritis — Bilateral Knees", description: "X-ray showed joint space narrowing.", sourceDocId: null },
      { id: 3, year: "2025", date: "15 Mar 2025", type: "Lab Report", title: "HbA1c: 7.2%", description: "Diabetes well-controlled.", sourceDocId: "DOC-2005" },
      { id: 4, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Bilateral knee pain × 6 months", description: "AYUSH consultation for holistic management.", sourceDocId: null },
    ],
    documentIds: ["DOC-2005"],
    ayushData: {
      prakriti: "Kapha-Vata",
      vikriti: "Vata aggravated, Kapha increased",
      sara: "Pravara (Good)",
      samhanana: "Pravara",
      pramana: "Guru (Heavy build)",
      satmya: "Katu-Tikta Satmya (accustomed to pungent and bitter tastes)",
      sattva: "Madhyama",
      aharaShakti: "Abhyavaharana Shakti: Pravara; Jarana Shakti: Madhyama",
      vyayamaShakti: "Hina (Low — limited by joint pain)",
      vaya: "Vriddha (Elderly, 64 years)",
      aharaVihara: "Vegetarian diet, high in dairy; sedentary lifestyle; occasional yoga; adequate sleep",
    },
  },

  // ── MK-1006: Deepa Krishnan — Fatigue, General, In Review ────────────────
  {
    id: "MK-1006",
    name: "Deepa Krishnan",
    age: 30,
    gender: "Female",
    bloodGroup: "A-",
    contact: "+91 98100 11006",
    status: "In Review",
    consultationType: "General",
    chiefComplaint: "Persistent fatigue and weakness for 1 month",
    hpi: [
      "Generalised fatigue, no specific exacerbating factors",
      "Pallor noted by family members",
      "Breathlessness on moderate exertion",
      "No bleeding history, heavy menstrual cycles noted",
    ],
    pmh: "Iron deficiency anaemia (2023, treated)",
    medications: [],
    allergies: [],
    familyHistory: "Not provided",
    personalHistory: "Working professional, vegetarian, irregular diet",
    rosPositive: ["Fatigue", "Pallor", "Breathlessness on exertion", "Menorrhagia"],
    redFlags: [],
    completeness: 60,
    timeline: [
      { id: 1, year: "2023", date: "10 Feb 2023", type: "Diagnosis", title: "Iron Deficiency Anaemia", description: "Haemoglobin 8.2 g/dL. Iron supplementation given.", sourceDocId: null },
      { id: 2, year: "2023", date: "15 Jun 2023", type: "Lab Report", title: "Haemoglobin: 11.4 g/dL", description: "Improved after 4-month supplementation.", sourceDocId: null },
      { id: 3, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Persistent fatigue × 1 month", description: "Possible recurrence of anaemia.", sourceDocId: null },
    ],
    documentIds: ["DOC-2006"],
  },

  // ── MK-1007: Arjun Pillai — PRIORITY: Chest symptoms ─────────────────────
  {
    id: "MK-1007",
    name: "Arjun Pillai",
    age: 55,
    gender: "Male",
    bloodGroup: "B+",
    contact: "+91 98100 11007",
    status: "Priority",
    consultationType: "General",
    chiefComplaint: "Severe chest discomfort with shortness of breath, onset 2 hours ago",
    hpi: [
      "Sudden onset of severe central chest discomfort",
      "Radiation to left arm and jaw",
      "Diaphoresis (heavy sweating) present",
      "Shortness of breath at rest",
      "Nausea and light-headedness",
    ],
    pmh: "Hypertension (Diagnosed 2015)\nDyslipidaemia (Diagnosed 2018)",
    medications: [
      { name: "Amlodipine", details: "5 mg once daily", source: "Prescription" },
      { name: "Atorvastatin", details: "40 mg at night", source: "Prescription" },
      { name: "Aspirin", details: "75 mg once daily", source: "Prescription" },
    ],
    allergies: [],
    familyHistory: "Father: Cardiac event (age 52)\nBrother: Hypertension",
    personalHistory: "Active smoker (10 cigarettes/day), no alcohol",
    rosPositive: ["Chest discomfort", "Shortness of breath", "Diaphoresis", "Nausea", "Light-headedness"],
    redFlags: ["Severe chest discomfort", "Shortness of breath at rest", "Diaphoresis", "Radiation to left arm"],
    completeness: 70,
    timeline: [
      { id: 1, year: "2015", date: "20 Aug 2015", type: "Diagnosis", title: "Hypertension Diagnosed", description: "BP 158/96 mmHg on repeated readings.", sourceDocId: null },
      { id: 2, year: "2018", date: "03 Feb 2018", type: "Diagnosis", title: "Dyslipidaemia", description: "Elevated LDL cholesterol on lipid profile.", sourceDocId: null },
      { id: 3, year: "2025", date: "10 Nov 2025", type: "Lab Report", title: "Lipid Profile", description: "LDL: 142 mg/dL. Statin dose reviewed.", sourceDocId: "DOC-2007" },
      { id: 4, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "⚠ Priority: Chest discomfort × 2 hours", description: "Potential emergency. Doctor review required immediately.", sourceDocId: null },
    ],
    documentIds: ["DOC-2007"],
  },

  // ── MK-1008: Meera Iyer — Skin complaint, AYUSH, Waiting ─────────────────
  {
    id: "MK-1008",
    name: "Meera Iyer",
    age: 27,
    gender: "Female",
    bloodGroup: "AB-",
    contact: "+91 98100 11008",
    status: "Waiting",
    consultationType: "AYUSH",
    chiefComplaint: "Recurrent skin rash on face and neck for 3 months",
    hpi: [
      "Erythematous papular rash, non-itchy",
      "Worsens in summer and with spicy food",
      "Tried moisturisers without significant relief",
      "No fever, no joint pain",
    ],
    pmh: "No significant past medical history",
    medications: [
      { name: "Topical betamethasone", details: "Apply once daily (self-started)", source: "Patient (self-started)" },
    ],
    allergies: [],
    familyHistory: "Mother: Eczema",
    personalHistory: "Software engineer, high stress, irregular sleep, frequent travel",
    rosPositive: ["Skin rash", "Stress", "Disturbed sleep"],
    redFlags: [],
    completeness: 65,
    timeline: [
      { id: 1, year: "2026", date: "01 Jun 2026", type: "Diagnosis", title: "Skin rash — onset noted", description: "Rash first appeared on cheeks and neck.", sourceDocId: null },
      { id: 2, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Recurrent skin rash × 3 months", description: "AYUSH consultation for skin and lifestyle review.", sourceDocId: null },
    ],
    documentIds: [],
    ayushData: {
      prakriti: "Pitta-Vata",
      vikriti: "Pitta significantly aggravated",
      sara: "Madhyama",
      samhanana: "Hina (Lean build)",
      pramana: "Madhyama",
      satmya: "Katu Satmya (accustomed to spicy food — which is aggravating current condition)",
      sattva: "Pravara (Good mental strength)",
      aharaShakti: "Abhyavaharana Shakti: Pravara; Jarana Shakti: Madhyama",
      vyayamaShakti: "Madhyama",
      vaya: "Yuva (27 years)",
      aharaVihara: "High spice intake, irregular meals, late nights, frequent travel, high stress",
    },
  },

  // ── MK-1009: Santosh Patil — Digestive complaint, General, Waiting ────────
  {
    id: "MK-1009",
    name: "Santosh Patil",
    age: 40,
    gender: "Male",
    bloodGroup: "O+",
    contact: "+91 98100 11009",
    status: "Waiting",
    consultationType: "General",
    chiefComplaint: "Bloating, indigestion and epigastric discomfort for 2 weeks",
    hpi: [
      "Bloating after meals, worse after oily food",
      "Heartburn, especially at night",
      "No significant weight loss",
      "No blood in stools",
    ],
    pmh: "GERD (Diagnosed 2022)",
    medications: [
      { name: "Pantoprazole", details: "40 mg once daily before breakfast", source: "Prescription" },
    ],
    allergies: [{ name: "Codeine", source: "Patient" }],
    familyHistory: "Father: Peptic ulcer disease",
    personalHistory: "Restaurant business owner, high-stress, irregular meals, no smoking, occasional alcohol",
    rosPositive: ["Bloating", "Heartburn", "Indigestion"],
    redFlags: [],
    completeness: 72,
    timeline: [
      { id: 1, year: "2022", date: "14 Sep 2022", type: "Diagnosis", title: "GERD Diagnosed", description: "Endoscopy confirmed reflux oesophagitis grade A.", sourceDocId: null },
      { id: 2, year: "2024", date: "20 Apr 2024", type: "Lab Investigation", title: "H. pylori Test: Negative", description: "Urea breath test negative.", sourceDocId: null },
      { id: 3, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Bloating × 2 weeks", description: "Recurrent GERD symptoms with new bloating.", sourceDocId: null },
    ],
    documentIds: ["DOC-2008"],
  },

  // ── MK-1010: Kavitha Sundaram — General follow-up, AYUSH, Completed ───────
  {
    id: "MK-1010",
    name: "Kavitha Sundaram",
    age: 52,
    gender: "Female",
    bloodGroup: "A+",
    contact: "+91 98100 11010",
    status: "Completed",
    consultationType: "AYUSH",
    chiefComplaint: "General wellness consultation and Panchakarma follow-up",
    hpi: [
      "Follow-up after Panchakarma therapy 3 months ago",
      "Reports improved digestion and energy levels",
      "Mild joint stiffness returning",
      "Enquiring about seasonal diet modifications",
    ],
    pmh: "Hypothyroidism (Diagnosed 2018)\nMild Osteoporosis (Diagnosed 2024)",
    medications: [
      { name: "Levothyroxine", details: "75 mcg once daily", source: "Prescription" },
      { name: "Calcium + Vitamin D3", details: "One tablet daily", source: "Prescription" },
    ],
    allergies: [],
    familyHistory: "Mother: Hypothyroidism\nMother: Osteoporosis",
    personalHistory: "Retired, regular yoga practitioner, vegetarian, non-smoker",
    rosPositive: ["Joint stiffness (mild)", "Improved energy"],
    redFlags: [],
    completeness: 95,
    timeline: [
      { id: 1, year: "2018", date: "05 Mar 2018", type: "Diagnosis", title: "Hypothyroidism", description: "TSH elevated. Levothyroxine started.", sourceDocId: null },
      { id: 2, year: "2024", date: "22 Jan 2024", type: "Diagnosis", title: "Mild Osteoporosis", description: "DEXA scan: T-score -2.6. Calcium supplementation started.", sourceDocId: null },
      { id: 3, year: "2026", date: "12 May 2026", type: "Hospitalization", title: "Panchakarma Therapy", description: "5-day in-patient Panchakarma at AYUSH centre.", sourceDocId: "DOC-2009" },
      { id: 4, year: "2026", date: "26 Aug 2026", type: "Current Consultation", title: "Follow-up and wellness review", description: "3-month post-Panchakarma follow-up.", sourceDocId: null },
    ],
    documentIds: ["DOC-2009"],
    ayushData: {
      prakriti: "Vata-Kapha",
      vikriti: "Vata mildly aggravated",
      sara: "Pravara (Good)",
      samhanana: "Madhyama",
      pramana: "Madhyama",
      satmya: "Madhura-Lavana (accustomed to sweet and salty tastes)",
      sattva: "Pravara",
      aharaShakti: "Abhyavaharana Shakti: Madhyama; Jarana Shakti: Pravara",
      vyayamaShakti: "Madhyama (yoga practitioner)",
      vaya: "Vriddha (52 years)",
      aharaVihara: "Regular meal timings, vegetarian, low spice; daily yoga 45 min; 7-8 hours sleep; no harmful habits",
    },
  },
];
