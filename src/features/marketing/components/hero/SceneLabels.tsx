'use client';

import React from 'react';
import { Html } from '@react-three/drei';
import { SCENE_CONFIG } from './scene.config';

export function SceneLabels({
  hoveredId,
  onHover,
}: {
  hoveredId: string | null;
  onHover: (id: string | null) => void;
}) {
  const scrollTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {SCENE_CONFIG.islands.map((island) => {
        const isHovered = hoveredId === island.id;
        return (
          <Html
            key={island.id}
            position={[island.position[0], island.position[1] + 0.85, island.position[2]]}
            center
            distanceFactor={9}
          >
            <button
              type="button"
              onMouseEnter={() => onHover(island.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => scrollTo(island.targetSection)}
              className={`group flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-field backdrop-blur-md transition-all duration-200 cursor-pointer select-none font-title text-xs ${
                isHovered
                  ? 'bg-surface text-primary shadow-nile-2 scale-105 border border-line ring-2 ring-primary/20'
                  : 'bg-surface/85 text-ink hover:text-primary shadow-nile-1 border border-line'
              }`}
            >
              <span className="font-bold whitespace-nowrap text-xs">{island.label}</span>
              <span className="text-[10px] text-ink-muted hidden sm:inline whitespace-nowrap">
                {island.sublabel}
              </span>
            </button>
          </Html>
        );
      })}
    </>
  );
}
