import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import CursorTrail from './components/CursorTrail.jsx'
import Shell from './components/Shell.jsx'
import Opening from './pages/Opening.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Workouts from './pages/Workouts.jsx'
import Hydration from './pages/Hydration.jsx'
import Nutrition from './pages/Nutrition.jsx'
import DietPlan from './pages/DietPlan.jsx'
import Scan from './pages/Scan.jsx'
import JogTracker from './pages/JogTracker.jsx'
import Chat from './pages/Chat.jsx'
import Sky from './pages/Sky.jsx'
import WeeklyWrap from './pages/WeeklyWrap.jsx'
import Predict from './pages/Predict.jsx'
import You from './pages/You.jsx'
import { primeVoices } from './services/voice.js'

export default function App() {
  // Warm up the OS voice list once, so the first coach line isn't silent.
  useEffect(() => {
    primeVoices()
  }, [])

  return (
    <>
      <CursorTrail />
      <Routes>
        {/* "/" is the opening mark, and it is the only screen outside the shell.
            It is deliberately unconditional — no `onboarded ? redirect : screen`
            ternary. Shell.jsx sends an un-onboarded visitor here, so if this
            route ever redirected away without setting the flag first, the two
            would bounce off each other forever. Opening sets the flag itself and
            then leaves, which makes the loop impossible rather than unlikely.

            It costs about two seconds, replaces itself in history so Back does
            not replay it, and skips on any click or keypress. */}
        <Route path="/" element={<Opening />} />
        {/* Pathless layout route: everything below renders inside the desktop shell. */}
        <Route element={<Shell />}>
          <Route path="/today" element={<Dashboard />} />
          <Route path="/move" element={<Workouts />} />
          <Route path="/water" element={<Hydration />} />
          <Route path="/food" element={<Nutrition />} />
          <Route path="/plan" element={<DietPlan />} />
          <Route path="/scan" element={<Scan />} />
          <Route path="/jog" element={<JogTracker />} />
          <Route path="/neha" element={<Chat />} />
          <Route path="/sky" element={<Sky />} />
          <Route path="/week" element={<WeeklyWrap />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/you" element={<You />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
