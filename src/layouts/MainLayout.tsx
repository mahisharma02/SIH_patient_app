import { Outlet } from "react-router-dom"
import { Header } from "../components/shared/Header"
import { useSession } from "../context/SessionContext"

export function MainLayout() {
  const { state } = useSession();
  
  // Accessibility classes mapping
  const textSizeClass = {
    'normal': 'text-base',
    'large': 'text-lg md:text-xl',
    'xlarge': 'text-xl md:text-2xl',
  }[state.accessibility.textSize];

  const highContrastClass = state.accessibility.highContrast 
    ? 'contrast-125 saturate-150 bg-white text-black' 
    : 'bg-slate-50 text-slate-900';

  return (
    <div className={`min-h-screen font-sans transition-all duration-300 ${textSizeClass} ${highContrastClass}`}>
      <Header />
      <main className="w-full max-w-[1400px] mx-auto px-4 py-8 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}
