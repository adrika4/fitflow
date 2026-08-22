import { useEffect, useRef } from 'react'

/**
 * Soft glow that sits under the cursor, with a short tail behind it.
 *
 * The important part is that the *bright* part is anchored to the live
 * pointer position and redrawn every frame, so it is always underneath the
 * cursor rather than catching up to it. An earlier version only drew the
 * points recorded on pointermove, which meant the densest, brightest part of
 * the trail was wherever the mouse had last slowed down — several inches
 * behind where you were actually looking.
 *
 * Drawn additively ('lighter'), which is how light behaves on a dark canvas:
 * overlapping passes brighten instead of building up a grey film.
 *
 * It picks up the live --accent value, so the glow is emerald on a steady day
 * and amber on a full-send day. Skipped entirely for touch devices and for
 * anyone who asked for reduced motion.
 */
export default function CursorTrail() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const touch = window.matchMedia('(hover: none)').matches
    if (reduce || touch) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf
    const pts = []

    // Live pointer position. null until the mouse has moved once, so nothing
    // is drawn in the top-left corner before the user touches the mouse.
    let cur = null

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const readAccent = () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--accent-rgb')
        .trim() || '52,211,153'

    let accent = readAccent()
    let accentTick = 0

    const onMove = (e) => {
      cur = { x: e.clientX, y: e.clientY }
      pts.push({ x: e.clientX, y: e.clientY, life: 1 })
      // A short tail. Long tails are what made it read as lagging.
      if (pts.length > 12) pts.shift()
    }

    // Leaving the window should take the glow with it, not park it at the edge.
    const onLeave = () => {
      cur = null
    }

    /** One soft additive dab of accent-coloured light. */
    const glow = (x, y, r, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(${accent},${a})`)
      g.addColorStop(0.45, `rgba(${accent},${a * 0.35})`)
      g.addColorStop(1, `rgba(${accent},0)`)
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      if (++accentTick % 30 === 0) accent = readAccent()
      ctx.globalCompositeOperation = 'lighter'

      // The tail first, so the head sits on top of it.
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        p.life -= 0.055
        if (p.life <= 0) continue
        glow(p.x, p.y, 26 * p.life + 6, 0.06 * p.life)
      }
      while (pts.length && pts[0].life <= 0) pts.shift()

      // The head: centred exactly on the cursor, every single frame.
      if (cur) {
        glow(cur.x, cur.y, 54, 0.1)
        glow(cur.x, cur.y, 16, 0.16)
      }

      ctx.globalCompositeOperation = 'source-over'
      raf = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onMove)
    document.addEventListener('pointerleave', onLeave)

    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  )
}
