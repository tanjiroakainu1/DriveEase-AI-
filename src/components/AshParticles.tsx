import { useMemo } from 'react'

type Particle = {
  x: number
  y: number
  w: number
  h: number
  dur: number
  delay: number
  opacity: number
  tint: 'ash' | 'lilac'
}

function buildParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => {
    const t = ((i * 7919) % 1000) / 1000
    return {
      x: ((i * 47.31 + t * 37) % 100) as number,
      y: ((i * 61.73 + t * 29) % 100) as number,
      w: 3 + (i % 5),
      h: 3 + ((i * 3) % 6),
      dur: 18 + (i % 14) * 2.2,
      delay: -((i * 0.41) % 28),
      opacity: 0.14 + (i % 8) * 0.028,
      tint: i % 6 === 0 ? 'lilac' : 'ash',
    }
  })
}

const bgAsh =
  'linear-gradient(145deg, rgba(120, 112, 106, 0.55) 0%, rgba(90, 84, 78, 0.35) 100%)'
const bgLilac =
  'linear-gradient(145deg, rgba(150, 125, 180, 0.45) 0%, rgba(110, 95, 135, 0.3) 100%)'

/**
 * Global decorative layer: soft floating “ash” motes with occasional candy-lilac specks.
 * Sits behind app content (see `main.tsx` stacking).
 */
export function AshParticles() {
  const particles = useMemo(() => buildParticles(64), [])

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden
    >
      {particles.map((p, i) => (
        <span
          key={i}
          className="ash-particle-motion absolute rounded-[45%_55%_50%_50%] shadow-[0_0_18px_rgba(100,90,85,0.2)]"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.w,
            height: p.h,
            background: p.tint === 'lilac' ? bgLilac : bgAsh,
            opacity: p.opacity,
            animation: `ash-drift ${p.dur}s linear infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
