# MediKiosk — Patient Case-Taking Software

An accessible healthcare **prototype** for pre-consultation case-taking. MediKiosk helps patients record symptoms and medical history before a consultation, and gives doctors a structured view of the information for review.

The project brings together separate patient and doctor portals, AI-assisted follow-up questions, voice interaction, document intake and a patient health journey in a single React application.

## Key features

| Module | Existing implementation |
| --- | --- |
| Patient identification | Patient lookup, registration and a patient ID; demo patient records are available. |
| Consultation workflow | Select modern medicine or AYUSH, choose a doctor, provide consent, complete case-taking and review the case. |
| AI-assisted questions | Gemini integration generates follow-up questions from the complaint and prior answers, with a fallback question when generation is unavailable. |
| Voice and accessibility | Browser speech recognition and speech synthesis, English/Hindi interface translations, adjustable text size and high-contrast controls. Speech recognition currently uses English. |
| Document intake | File selection, preview and camera scanning, document categorisation and a simulated OCR/verification workflow. |
| Health journey | View patient-specific sample records, documents and timeline alongside the current local session. |
| Doctor portal | View assigned/demo patients, review clinical history and update local case status through verification, consultation and completion. |
| Demo scenarios | Built-in demo controls support normal and red-flag sample cases for exploring the interface. |

## System workflow

```mermaid
flowchart TD
    A["Patient / doctor role selection"] --> B["Patient identification or registration"]
    B --> C["Patient dashboard"]
    C --> D["Select consultation type"]
    D --> E["Choose doctor from consultation-type list"]
    E --> F["Consent"]
    F --> G{"Consultation type"}
    G -->|Modern medicine| H["Complaint and adaptive follow-up questions"]
    G -->|AYUSH| I["AYUSH case-taking form"]
    H --> J["Clinical history and case summary"]
    I --> J
    J --> K["Document selection / scan and optional simulated OCR"]
    K --> L["Review and submit case"]
    L --> M["Local case status and attempted Supabase save"]
    A --> N["Doctor portal"]
    M --> N
    N --> O["Review assigned case"]
    O --> P["Verify / start consultation / complete"]
    C --> Q["Medical records and health journey"]
```

### Data and AI architecture

- **Frontend:** React Context manages patient session, demonstration sign-in and case state. Browser local storage persists this state in the current browser.
- **Database:** Supabase client integration and sample PostgreSQL schema support patient/doctor lookup, patient creation and consultation insert attempts. Mock records and local cases support the demo when backend operations fail.
- **AI:** Google Gemini SDK for adaptive follow-up questions; clinical summaries are assembled from the patient's complaint and recorded answers, not independently validated medical conclusions.
- **Documents:** browser file/camera APIs for intake; the existing OCR screen simulates extraction from sample data. Tesseract.js is listed as a dependency but real OCR extraction is not active in the current document workflow.

## Frontend screenshots

Screenshots captured from the actual running MediKiosk frontend using the built-in demonstration workflow. Views are cropped where necessary to exclude patient-identifying information and medical records.

### Patient and doctor entry

![MediKiosk role selection](docs/screenshots/role-selection.jpg)

### Patient dashboard

![Patient home and pre-consultation entry](docs/screenshots/patient-dashboard.jpg)

### Consultation type

![General clinical and AYUSH consultation options](docs/screenshots/consultation-type.jpg)

### Doctor selection

![Doctor selection and availability](docs/screenshots/doctor-selection.jpg)

### Voice and text case-taking

![Voice and text complaint input options](docs/screenshots/voice-case-taking.jpg)

### Document intake

![Medical document upload interface](docs/screenshots/document-intake.jpg)

### Doctor workspace

![Doctor workspace and case-status filters](docs/screenshots/doctor-workspace.jpg)

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, React Router |
| Styling | Tailwind CSS, Lucide React |
| State | React Context, browser Local Storage |
| Data integration | Supabase JavaScript SDK, PostgreSQL |
| AI integration | Google Generative AI SDK (Gemini) |
| Voice and camera | Web Speech API, MediaDevices API |
| Document prototype | File APIs, Tesseract.js dependency, simulated extraction |
| Tooling | TypeScript compiler, Oxlint, npm, GitHub |

## Project structure

```text
src/
  components/       Shared and UI components
  context/          Authentication, session and case contexts
  data/             Demonstration patients, doctors and documents
  layouts/          Patient and doctor layouts
  lib/              Translations, speech recognition and utilities
  pages/            Existing patient and doctor screens
  services/         Supabase and Gemini clients
supabase/
  schema.sql        Demonstration database schema and sample records
public/             Static assets
docs/screenshots/   Screenshots of the existing interface
package.json        Scripts and dependencies
```

## Getting started

**Prerequisites:** Node.js 22.12+ or a compatible newer LTS release, npm, and a separate Supabase development project.

```bash
git clone https://github.com/mahisharma02/SIH_patient_app.git
cd SIH_patient_app
npm ci
```

Create `.env.local` in the project root for local development:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-development-project-publishable-key
VITE_GEMINI_API_KEY=
```

The Supabase client requires a valid development project URL and publishable/anonymous key. Gemini is optional; the existing application uses a fallback question when generation is unavailable. **Vite environment variables are included in the client bundle.** Never put a service-role key or sensitive long-lived API credential in a frontend environment variable.

For a fresh, disposable development database only, inspect `supabase/schema.sql` before applying it. The existing script drops and recreates tables and seeds sample data, so **never run it in a database containing patient or production records**.

Start the application:

```bash
npm run dev
```

Use the local URL shown in the terminal. The login screen supports the existing patient and doctor demo lookups; `/demo` opens the built-in development scenario controls. Use fictional data only, and use a browser that supports speech recognition or enter symptoms with text.

### Available routes

| Route | Screen |
| --- | --- |
| `/login` | Patient/doctor role selection and login |
| `/patient/home` | Patient home |
| `/patient/identify` | Patient identification/registration |
| `/patient/select-type`, `/patient/choose-doctor` | Consultation type and doctor selection |
| `/patient/consent`, `/patient/pre-consultation`, `/patient/ayush` | Consent and case-taking |
| `/patient/documents`, `/patient/review`, `/patient/status` | Document intake, case review and status |
| `/patient/records`, `/patient/health-journey` | Medical records and health journey |
| `/doctor/patients`, `/doctor/patient/:patientId` | Doctor patient list and case dashboard |
| `/demo` | Development demo controls |

### Build and lint

```bash
npm run build
npm run lint
npm run preview
```

## Project scope and limitations

MediKiosk demonstrates the pre-consultation experience, not a production healthcare record system. Patient and doctor demo identification is not production-grade authentication; demo database policies are permissive and patient state can be stored locally. Use only fictional information. Clinical summaries and demo red-flag indicators are not a diagnosis or validated triage system and require clinician review.

The longer-term vision includes multilingual speech recognition, actual OCR extraction, symptom-based specialist recommendations and consent-based interoperability between participating hospitals. These are **not represented as completed functionality** in this repository. No clinical or privacy compliance certification is claimed.

