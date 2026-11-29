'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

export function AnimatedBackground() {
  const pathname = usePathname();

  // Exclusively render on the home landing page per user requirement
  if (pathname !== '/' && pathname !== '') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {/* 1. Ambient Lighting Orbs */}
      <div className="absolute -top-32 right-[5%] w-[480px] h-[480px] rounded-full bg-gradient-to-br from-amber-400/12 via-orange-400/08 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] -left-32 w-[460px] h-[460px] rounded-full bg-gradient-to-tr from-emerald-500/12 via-teal-400/08 to-transparent blur-[130px] pointer-events-none" />
      <div className="absolute top-[65%] -right-24 w-[440px] h-[440px] rounded-full bg-gradient-to-tl from-sky-400/12 via-blue-500/08 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[8%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-amber-300/10 via-emerald-400/08 to-transparent blur-[130px] pointer-events-none" />

      {/* 2. Micro Dot Grid for Digital Texture */}
      <div
        className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04]"
        style={{
          backgroundImage: `radial-gradient(var(--ink) 1px, transparent 1px)`,
          backgroundSize: '36px 36px',
        }}
      />
    </div>
  );
}

export default AnimatedBackground;
