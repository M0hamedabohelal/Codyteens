'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from './scene.config';

export function PathCurve() {
  const dot1Ref = useRef<THREE.Mesh>(null);
  const dot2Ref = useRef<THREE.Mesh>(null);
  const dot3Ref = useRef<THREE.Mesh>(null);
  const dot4Ref = useRef<THREE.Mesh>(null);

  // Smooth CatmullRom curve connecting the 3 islands
  const curve = useMemo(() => {
    const points = SCENE_CONFIG.pathPoints.map((p) => new THREE.Vector3(...p));
    return new THREE.CatmullRomCurve3(points);
  }, []);

  // Animate moving energy pulses along the path
  useFrame((state) => {
    const t = (state.clock.getElapsedTime() * 0.14) % 1;
    if (dot1Ref.current) {
      dot1Ref.current.position.copy(curve.getPointAt(t));
    }
    if (dot2Ref.current) {
      dot2Ref.current.position.copy(curve.getPointAt((t + 0.25) % 1));
    }
    if (dot3Ref.current) {
      dot3Ref.current.position.copy(curve.getPointAt((t + 0.5) % 1));
    }
    if (dot4Ref.current) {
      dot4Ref.current.position.copy(curve.getPointAt((t + 0.75) % 1));
    }
  });

  return (
    <group>
      {/* 1. Outer Translucent Glow Tube */}
      <mesh>
        <tubeGeometry args={[curve, 64, 0.055, 12, false]} />
        <meshBasicMaterial color="#FDBA74" transparent opacity={0.25} />
      </mesh>

      {/* 2. Core Solid Luminous Path */}
      <mesh>
        <tubeGeometry args={[curve, 64, 0.028, 12, false]} />
        <meshStandardMaterial
          color="#C96442"
          roughness={0.2}
          metalness={0.2}
        />
      </mesh>

      {/* 3. Traveling Energy Beads */}
      <mesh ref={dot1Ref}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      <mesh ref={dot2Ref}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshBasicMaterial color="#34D399" />
      </mesh>
      <mesh ref={dot3Ref}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshBasicMaterial color="#FBBF24" />
      </mesh>
      <mesh ref={dot4Ref}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshBasicMaterial color="#F97316" />
      </mesh>
    </group>
  );
}
