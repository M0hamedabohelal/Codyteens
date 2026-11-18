'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const Scene = dynamic(() => import('./LearningPathScene'), {
  ssr: false,
  loading: () => <HeroFallbackPoster />,
});

function HeroFallbackPoster() {
  return (
    <div className="relative w-full h-full min-h-[420px] flex items-center justify-center p-6 bg-surface/50 rounded-card border border-line/60">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-accent-soft text-accent flex items-center justify-center text-xl font-title font-bold shadow-nile-1">
            📖
          </div>
          <div className="w-8 h-0.5 bg-line" />
          <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary flex items-center justify-center text-xl font-title font-bold shadow-nile-1">
            💻
          </div>
          <div className="w-8 h-0.5 bg-line" />
          <div className="w-14 h-14 rounded-2xl bg-[#FAF0D7] text-gold flex items-center justify-center text-xl font-title font-bold shadow-nile-1">
            🎯
          </div>
        </div>
        <p className="text-xs font-title font-semibold text-ink-muted">
          مسار التعلم: افهم الشرح → طبّق بالكود → حقق التفوق
        </p>
      </div>
    </div>
  );
}

export function HeroScene() {
  const [canRender3D, setCanRender3D] = useState(false);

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

  if (!canRender3D) {
    return <HeroFallbackPoster />;
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <Scene />
    </div>
  );
}

export default HeroScene;
