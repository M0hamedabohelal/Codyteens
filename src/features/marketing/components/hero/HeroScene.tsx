'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { SCENE_CONFIG } from './scene.config';
import { Sparkles, ArrowLeft } from 'lucide-react';

const Scene = dynamic(() => import('./LearningPathScene'), {
  ssr: false,
  loading: () => <HeroFallbackPoster />,
});

function HeroFallbackPoster() {
  return (
    <div className="relative w-full h-[460px] sm:h-[520px] flex items-center justify-center p-8 bg-[var(--surface)] rounded-[28px] border border-[var(--line)] shadow-xs">
      <div className="text-center space-y-6 max-w-md">
        <div className="flex items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex flex-col items-center justify-center shadow-xs">
            <span className="text-2xl">📖</span>
            <span className="text-[10px] font-bold font-heading mt-0.5">01 افهم</span>
          </div>
          <div className="w-8 h-0.5 bg-[var(--line)]" />
          <div className="w-16 h-16 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex flex-col items-center justify-center shadow-xs">
            <span className="text-2xl">💻</span>
            <span className="text-[10px] font-bold font-heading mt-0.5">02 طبّق</span>
          </div>
          <div className="w-8 h-0.5 bg-[var(--line)]" />
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-[var(--gold)] flex flex-col items-center justify-center shadow-xs">
            <span className="text-2xl">🏆</span>
            <span className="text-[10px] font-bold font-heading mt-0.5">03 تقدّم</span>
          </div>
        </div>
        <p className="text-sm font-semibold text-[var(--ink)]">
          مسار التعلّم: افهم المنهج → طبّق بالكود → تفوّق في امتحان التابلت
        </p>
      </div>
    </div>
  );
}

export function HeroScene() {
  const [canRender3D, setCanRender3D] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setCanRender3D(false);
        return;
      }
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setCanRender3D(!!gl);
    } catch {
      setCanRender3D(false);
    }
  }, []);

  const scrollTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (!canRender3D) {
    return <HeroFallbackPoster />;
  }

  return (
    <div className="relative w-full h-[460px] sm:h-[520px] rounded-[28px] bg-[var(--surface)] border border-[var(--line)] shadow-xs overflow-hidden flex flex-col justify-between">
      {/* Top Subtle Status Badge */}
      <div className="absolute top-4 right-4 z-10 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-alt)]/90 backdrop-blur-md text-[var(--ink-muted)] border border-[var(--line)] shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
          <span>مسار التعلّم التفاعلي</span>
        </span>
      </div>

      {/* 3D WebGL Canvas Layer */}
      <div className="absolute inset-0 w-full h-full">
        <Scene hoveredId={hoveredId} onHover={setHoveredId} />
      </div>

      {/* Bottom Clean Interactive Navigation HUD */}
      <div className="relative z-10 mt-auto p-4 sm:p-5">
        <div className="bg-[var(--surface)]/95 backdrop-blur-md rounded-[20px] border border-[var(--line)] p-2 shadow-md">
          <div className="grid grid-cols-3 gap-2">
            {SCENE_CONFIG.islands.map((island) => {
              const isActive = hoveredId === island.id;
              return (
                <button
                  key={island.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(island.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => scrollTo(island.targetSection)}
                  className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl transition-all duration-200 cursor-pointer text-center select-none ${
                    isActive
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)] shadow-xs scale-[1.02]'
                      : 'hover:bg-[var(--bg-alt)] text-[var(--ink)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold font-heading text-xs sm:text-sm">
                    <span>{island.icon}</span>
                    <span>{island.number} {island.label}</span>
                  </div>
                  <span className="text-[10px] text-[var(--ink-muted)] hidden sm:block truncate mt-0.5">
                    {island.sublabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroScene;
