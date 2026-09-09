import { Activity } from "lucide-react"
import { LanguageSelector } from "./LanguageSelector"
import { AccessibilityControls } from "./AccessibilityControls"
import { Link } from "react-router-dom"

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-medical-100 bg-white shadow-sm">
      <div className="w-full max-w-[1400px] mx-auto px-4 py-4 md:py-6 flex items-center justify-between flex-wrap gap-4">
        <Link to="/" className="flex items-center gap-4 hover:opacity-80 transition-opacity">
          <div className="bg-medical-700 p-3 rounded-2xl shadow-sm">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl md:text-3xl font-bold text-medical-950 tracking-tight">MediKiosk</span>
            <span className="hidden sm:block text-sm text-medical-600 font-medium">Your Health. Our Priority.</span>
          </div>
        </Link>
        
        <div className="flex items-center gap-4">
          <LanguageSelector />
          <AccessibilityControls />
        </div>
      </div>
    </header>
  )
}
