import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './Sidebar.jsx'
import GradientMesh from './GradientMesh.jsx'
import Backdrop from '../three/Backdrop.jsx'
import { useApp } from '../store/AppState.jsx'

/**
 * The desktop app frame: a fixed rail on the left, everything else on the
 * right. AnimatePresence lives here rather than around the whole router,
 * so pages cross-fade while the sidebar stays put.
 *
 * Three layers, back to front:
 *   z-0   Backdrop  - the WebGL aurora, fixed to the viewport, mounted once
 *                     so it never restarts when you change page
 *   z-10  GradientMesh + content - the CSS mesh sits at the bottom of this
 *                     layer, the pages sit on top of it
 *
 * The content wrapper gets an explicit z-10, which means GradientMesh's
 * -z-10 is scoped inside that stacking context and cannot slip behind the
 * canvas. Without the explicit z-index the mesh and the canvas fight, and
 * which one wins depends on the browser.
 */
export default function Shell() {
  const location = useLocation()
  const { onboarded } = useApp()

  // Land on a page before the opening screen has run — a bookmark, a deep link,
  // or a refresh after "Forget everything" — and you get sent to "/". The path
  // you actually asked for travels with you, and Opening finishes by taking you
  // there instead of dumping you on Today.
  if (!onboarded) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }


  return (
    <div className="min-h-screen">
      <Backdrop />
      <Sidebar />
      <div className="relative z-10 min-h-screen pl-[268px]">
        <GradientMesh intensity={0.5} tone={location.pathname} />
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
