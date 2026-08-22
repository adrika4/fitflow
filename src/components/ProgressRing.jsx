import { motion } from 'framer-motion'

/**
 * SVG progress ring.
 *
 * The fill is animated from empty every time the value changes - it never
 * renders pre-filled, because watching it fill is the reward.
 * Mechanically: one circle with strokeDasharray set to the circumference,
 * and strokeDashoffset animated from full circumference down to the target.
 */
export default function ProgressRing({
  value = 0,
  size = 180,
  stroke = 14,
  duration = 1.1,
  children,
  className = '',
}) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const pct = Math.max(0, Math.min(100, value))
  const offset = circumference - (circumference * pct) / 100

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,.1)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        {children}
      </div>
    </div>
  )
}
