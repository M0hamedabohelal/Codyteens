'use client';

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BookIsland } from './islands/BookIsland';
import { CodeIsland } from './islands/CodeIsland';
import { ProgressIsland } from './islands/ProgressIsland';
import { PathCurve } from './PathCurve';
import { SCENE_CONFIG } from './scene.config';

function SceneContent({
  hoveredId,
  setHoveredId,
}: {
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}) {
  const worldGroupRef = useRef<THREE.Group>(null);

  const scrollTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Subtle natural camera / world parallax from mouse position
  useFrame((state) => {
    if (worldGroupRef.current) {
      const t = state.clock.getElapsedTime();
      const targetRotY = Math.sin(t * 0.3) * 0.04 + (state.pointer.x * 0.12);
      const targetRotX = 0.06 + (-state.pointer.y * 0.08);

      worldGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        worldGroupRef.current.rotation.y,
        targetRotY,
        0.05
      );
      worldGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        worldGroupRef.current.rotation.x,
        targetRotX,
        0.05
      );
    }
  });

  return (
    <group ref={worldGroupRef} position={[0, -0.15, 0]}>
      {/* 1. Book Island (Understand - افهم) */}
      <BookIsland
        position={SCENE_CONFIG.islands[0].position}
        isHovered={hoveredId === 'understand'}
        onPointerOver={() => setHoveredId('understand')}
        onPointerOut={() => setHoveredId(null)}
        onClick={() => scrollTo(SCENE_CONFIG.islands[0].targetSection)}
      />

      {/* 2. Code Island (Apply - طبّق) */}
      <CodeIsland
        position={SCENE_CONFIG.islands[1].position}
        isHovered={hoveredId === 'apply'}
        onPointerOver={() => setHoveredId('apply')}
        onPointerOut={() => setHoveredId(null)}
        onClick={() => scrollTo(SCENE_CONFIG.islands[1].targetSection)}
      />

      {/* 3. Progress Island (Advance - تقدّم) */}
      <ProgressIsland
        position={SCENE_CONFIG.islands[2].position}
        isHovered={hoveredId === 'progress'}
        onPointerOver={() => setHoveredId('progress')}
        onPointerOut={() => setHoveredId(null)}
        onClick={() => scrollTo(SCENE_CONFIG.islands[2].targetSection)}
      />

      {/* The glowing journey path */}
      <PathCurve />
    </group>
  );
}

export interface LearningPathSceneProps {
  hoveredId: string | null;
  onHover: (id: string | null) => void;
}

export default function LearningPathScene({ hoveredId, onHover }: LearningPathSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 2.1, 5.8], fov: 42 }}
      aria-hidden="true"
      className="w-full h-full cursor-grab active:cursor-grabbing"
    >
      {/* Warm ambient studio lighting */}
      <ambientLight intensity={0.9} />
      <directionalLight position={[6, 8, 5]} intensity={1.8} color="#FFFBF5" />
      <directionalLight position={[-5, 4, -3]} intensity={0.8} color="#E0F2FE" />
      <pointLight position={[0, 1.5, 2]} intensity={0.6} color="#FDE68A" distance={8} />

      <SceneContent hoveredId={hoveredId} setHoveredId={onHover} />
    </Canvas>
  );
}
