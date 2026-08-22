import Tilt from 'react-parallax-tilt'

/**
 * 3D perspective tilt on mouse hover, with a soft glare sweep.
 * A hover effect is only meaningful with a pointer, so this is one of the
 * things the desktop-first decision actually unlocked.
 *
 * Falls back to a plain div when the OS asks for reduced motion.
 */
export default function TiltCard({
  children,
  className = '',
  angle = 5,
  glare = true,
  scale = 1.012,
}) {
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduce) return <div className={className}>{children}</div>

  return (
    <Tilt
      tiltMaxAngleX={angle}
      tiltMaxAngleY={angle}
      perspective={1400}
      scale={scale}
      transitionSpeed={1600}
      glareEnable={glare}
      glareMaxOpacity={0.14}
      glareColor="#ffffff"
      glarePosition="all"
      glareBorderRadius="26px"
      className={className}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </Tilt>
  )
}
