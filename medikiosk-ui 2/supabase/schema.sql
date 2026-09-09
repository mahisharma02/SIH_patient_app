-- Schema for Medikiosk

-- Drop existing tables to ensure clean slate (Warning: This deletes existing data)
DROP TABLE IF EXISTS public.consultations CASCADE;
DROP TABLE IF EXISTS public.documents CASCADE;
DROP TABLE IF EXISTS public.doctors CASCADE;
DROP TABLE IF EXISTS public.patients CASCADE;

-- 1. Create Patients Table
CREATE TABLE public.patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT,
    contact TEXT,
    email TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Doctors Table
CREATE TABLE public.doctors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    department TEXT NOT NULL,
    contact TEXT,
    email TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Documents Table
CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    date DATE NOT NULL,
    extracted_data JSONB, -- Stores the OCR extracted fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Consultations/Cases Table
CREATE TABLE public.consultations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES public.doctors(id) ON DELETE SET NULL,
    chief_complaint TEXT,
    history_of_present_illness JSONB, -- Array of strings
    status TEXT DEFAULT 'pending', -- pending, reviewed, completed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Turn on Row Level Security (RLS)
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;

-- Create policies (For this demo, we'll allow all authenticated users to read/write)
-- In a real production app, you would restrict these heavily based on user roles.
CREATE POLICY "Allow all for authenticated" ON public.patients FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated" ON public.doctors FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated" ON public.documents FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated" ON public.consultations FOR ALL TO authenticated USING (true);

-- Insert Demo Data (Replacing the mockData.ts)
INSERT INTO public.patients (id, name, age, gender, contact, email) VALUES
('b2a472c3-1111-4444-8888-251f22116035', 'John Doe', 45, 'Male', '+1 (555) 123-4567', 'john.doe@example.com'),
('c3b583d4-2222-5555-9999-362f33227146', 'Jane Smith', 32, 'Female', '+1 (555) 987-6543', 'jane.smith@example.com');

INSERT INTO public.doctors (id, name, specialty, department, email) VALUES
('d1a11111-2222-3333-4444-555555555555', 'Dr. Sarah Jenkins', 'Cardiology', 'Heart Center', 'sarah.jenkins@hospital.com'),
('d2a22222-3333-4444-5555-666666666666', 'Dr. Michael Chen', 'Neurology', 'Brain Institute', 'michael.chen@hospital.com');
