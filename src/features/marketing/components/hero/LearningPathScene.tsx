'use client';

import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BookIsland } from './islands/BookIsland';
import { CodeIsland } from './islands/CodeIsland';
import { ProgressIsland } from './islands/ProgressIsland';
import { PathCurve } from './PathCurve';
import { SceneLabels } from './SceneLabels';
import { SCENE_CONFIG } from './scene.config';

function SceneContent({
  hoveredId,
  setHoveredId,
}: {
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}) {
  const worldGroupRef = useRef<THREE.Group>(null);

  // Subtle continuous world rotation and mouse tilt
  useFrame((state) => {
    if (worldGroupRef.current) {
      const t = state.clock.getElapsedTime();
      worldGroupRef.current.rotation.y = Math.sin(t * 0.35) * 0.05 + (state.pointer.x * 0.08);
      worldGroupRef.current.rotation.x = 0.08 + (-state.pointer.y * 0.05);
    }
  });

  return (
    <group ref={worldGroupRef} position={[0, -0.2, 0]}>
      {/* 1. Book Island (Understand) */}
      <BookIsland
        position={SCENE_CONFIG.islands[0].position}
        onPointerOver={() => setHoveredId('understand')}
        onPointerOut={() => setHoveredId(null)}
      />

      {/* 2. Code Island (Apply) */}
      <CodeIsland
        position={SCENE_CONFIG.islands[1].position}
        onPointerOver={() => setHoveredId('apply')}
        onPointerOut={() => setHoveredId(null)}
      />

      {/* 3. Progress Island (Advance) */}
      <ProgressIsland
        position={SCENE_CONFIG.islands[2].position}
        onPointerOver={() => setHoveredId('progress')}
        onPointerOut={() => setHoveredId(null)}
      />

      {/* The glowing journey path */}
      <PathCurve />

      {/* Real interactive HTML labels */}
      <SceneLabels hoveredId={hoveredId} onHover={setHoveredId} />
    </group>
  );
}

export default function LearningPathScene() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="w-full h-full min-h-[420px] sm:min-h-[500px]">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 2.8, 6.2], fov: 42 }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 7, 4]} intensity={1.2} />
        <directionalLight position={[-4, 3, -3]} intensity={0.4} color="#F3D9C8" />
        <SceneContent hoveredId={hoveredId} setHoveredId={setHoveredId} />
      </Canvas>
    </div>
  );
}
