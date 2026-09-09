import { Navigate, useLocation } from "react-router-dom"
import { useAuth, type UserRole } from "../../context/AuthContext"

interface ProtectedRouteProps {
  children: React.ReactNode
  requireRole: UserRole
}

/**
 * Redirects to /login if no user is authenticated.
 * Redirects to /login if user has the wrong role.
 */
export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 rounded-full border-4 border-medical-200 border-t-medical-600 animate-spin" />
      </div>
    )
  }

  // Allow unauthenticated access to /patient/identify for new patient registration
  if (!user && location.pathname === "/patient/identify") {
    return <>{children}</>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== requireRole) {
    // Wrong role — send back to login
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
