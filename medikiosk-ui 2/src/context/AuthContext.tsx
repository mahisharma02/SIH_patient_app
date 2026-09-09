import { createContext, useContext, useState, useEffect } from "react"
import type { ReactNode } from "react"

// ─── Types ────────────────────────────────────────────────────────────────────
export type UserRole = "PATIENT" | "DOCTOR"

export type AuthUser =
  | { role: "PATIENT"; patientId: string; patientName: string }
  | {
      role: "DOCTOR"
      doctorId: string
      doctorName: string
      department: string
      // Rich profile fields stored at login time from mock data
      specialisation: string
      role_title: string
      qualification: string
      experience: string
      languages: string[]
      availability: string
      consultationStatus: string
      bio: string
    }

interface AuthContextValue {
  user: AuthUser | null
  loginAsPatient: (patientId: string, patientName: string) => void
  loginAsDoctor: (doc: {
    id: string
    name: string
    department: string
    specialisation: string
    role: string
    qualification: string
    experience: string
    languages: string[]
    availability: string
    consultationStatus: string
    bio: string
  }) => void
  logout: () => void
  isLoading: boolean
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const AUTH_STORAGE_KEY = "medikiosk_auth_v1"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Rehydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as AuthUser
        setUser(parsed)
      }
    } catch {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const persist = (u: AuthUser) => {
    setUser(u)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(u))
  }

  const loginAsPatient = (patientId: string, patientName: string) => {
    persist({ role: "PATIENT", patientId, patientName })
  }

  const loginAsDoctor = (doc: {
    id: string
    name: string
    department: string
    specialisation: string
    role: string
    qualification: string
    experience: string
    languages: string[]
    availability: string
    consultationStatus: string
    bio: string
  }) => {
    persist({
      role: "DOCTOR",
      doctorId: doc.id,
      doctorName: doc.name,
      department: doc.department,
      specialisation: doc.specialisation,
      role_title: doc.role,
      qualification: doc.qualification,
      experience: doc.experience,
      languages: doc.languages,
      availability: doc.availability,
      consultationStatus: doc.consultationStatus,
      bio: doc.bio,
    })
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem(AUTH_STORAGE_KEY)
    // Also clear patient session so a new patient starts fresh
    localStorage.removeItem("medikiosk_session_v2")
  }

  return (
    <AuthContext.Provider value={{ user, loginAsPatient, loginAsDoctor, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
