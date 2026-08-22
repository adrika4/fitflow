/**
 * Seamless infinite ticker.
 *
 * The trick: render the same list twice inside a flex row, then animate
 * the row from translateX(0) to translateX(-50%). At -50% the second copy
 * sits exactly where the first started, so the loop restart is invisible.
 * Duration scales with the energy tempo, so a steady day scrolls slower than
 * a full-send one.
 */
export default function Marquee({ items, speedSeconds = 32, className = '' }) {
  const row = [...items, ...items]
  return (
    <div className={`mask-fade-x relative overflow-hidden ${className}`}>
      <div
        className="flex w-max gap-3 animate-marquee hover:[animation-play-state:paused]"
        style={{ animationDuration: `calc(${speedSeconds}s * var(--tempo))` }}
      >
        {row.map((item, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center gap-2 rounded-full border border-edge/80 bg-white/[0.05] px-5 py-2.5 text-sm text-ink/80 backdrop-blur"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: 'var(--accent)' }}
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}
