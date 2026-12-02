import { useState } from 'react';
import { motion } from 'motion/react';
import { Button, ProductColourScope, SectionHeader, SpotlightCard } from '../primitives';

const SEGMENTS = ['Tools', 'Money', 'Play', 'AI'] as const;

export function DesignMotionLab() {
  const [simulateReduced, setSimulateReduced] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealKey, setRevealKey] = useState(0);

  return (
    <section id="motion" className="space-y-8">
      <SectionHeader
        eyebrow="05 · Motion Lab"
        leadClause="Transform and opacity."
        keyClause="Reduced motion first."
        subtitle="Preview Kinvai spring physics and staggered reveals with a live reduced-motion toggle."
        action={
          <Button
            variant={simulateReduced ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setSimulateReduced((v) => !v)}
            aria-pressed={simulateReduced}
          >
            {simulateReduced ? 'Reduced motion: ON' : 'Reduced motion: OFF'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ProductColourScope product="prompt-vault">
          <SpotlightCard padding="md" radius="xl" className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="type-label text-ink-2">Spring Indicator (Transform Only)</p>
              <span className="font-mono text-[11px] text-ink-2">stiffness: 420 · damping: 34</span>
            </div>

            <div className="relative grid grid-cols-4 p-1 rounded-full bg-ink text-canvas">
              <motion.span
                aria-hidden="true"
                className="absolute top-1 bottom-1 left-1 w-[calc(25%-2px)] rounded-full bg-canvas"
                animate={{ x: `${activeIndex * 100}%` }}
                transition={
                  simulateReduced
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 420, damping: 34 }
                }
              />
              {SEGMENTS.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative z-10 min-h-[44px] text-sm font-medium transition-colors cursor-pointer ${
                    activeIndex === idx ? 'text-ink' : 'text-canvas/75 hover:text-canvas'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className="text-sm text-ink-2">
              This exact transform spring powers the floating mobile bottom bar without triggering
              layout recalculation.
            </p>
          </SpotlightCard>
        </ProductColourScope>

        <SpotlightCard padding="md" radius="xl" className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <p className="type-label text-ink-2">Staggered Entrance</p>
            <Button variant="secondary" size="sm" onClick={() => setRevealKey((k) => k + 1)}>
              Replay
            </Button>
          </div>

          <div key={revealKey} className="grid grid-cols-3 gap-3">
            {['Pay once', 'Private files', 'Instant access'].map((label, idx) => (
              <motion.div
                key={label}
                initial={simulateReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  simulateReduced
                    ? { duration: 0.01 }
                    : {
                        duration: 0.36,
                        delay: idx * 0.07,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
                className="rounded-[14px] bg-canvas border border-hairline p-4 text-center"
              >
                <p className="font-mono text-[11px] text-ink-2">0{idx + 1}</p>
                <p className="text-sm font-semibold text-ink mt-1">{label}</p>
              </motion.div>
            ))}
          </div>

          <p className="text-sm text-ink-2">
            At most three ambient looping animations may be visible at once; all motion degrades
            immediately under <code className="font-mono text-xs">prefers-reduced-motion</code>.
          </p>
        </SpotlightCard>
      </div>
    </section>
  );
}
