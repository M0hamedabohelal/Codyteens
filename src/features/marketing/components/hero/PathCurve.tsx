'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from './scene.config';

export function PathCurve() {
  const dot1Ref = useRef<THREE.Mesh>(null);
  const dot2Ref = useRef<THREE.Mesh>(null);
  const dot3Ref = useRef<THREE.Mesh>(null);

  // Smooth 3D curve through the islands
  const curve = useMemo(() => {
    const points = SCENE_CONFIG.pathPoints.map(p => new THREE.Vector3(...p));
    return new THREE.CatmullRomCurve3(points);
  }, []);

  // Moving particles along path
  useFrame((state) => {
    const t = (state.clock.getElapsedTime() * 0.12) % 1;
    if (dot1Ref.current) {
      const pos1 = curve.getPointAt(t);
      dot1Ref.current.position.copy(pos1);
    }
    if (dot2Ref.current) {
      const pos2 = curve.getPointAt((t + 0.35) % 1);
      dot2Ref.current.position.copy(pos2);
    }
    if (dot3Ref.current) {
      const pos3 = curve.getPointAt((t + 0.7) % 1);
      dot3Ref.current.position.copy(pos3);
    }
  });

  return (
    <group>
      {/* The main path tube */}
      <mesh>
        <tubeGeometry args={[curve, 64, 0.035, 12, false]} />
        <meshStandardMaterial color="#C96442" roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Moving Energy Dots */}
      <mesh ref={dot1Ref}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color="#FAF6EF" emissive="#C96442" emissiveIntensity={0.6} />
      </mesh>

      <mesh ref={dot2Ref}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color="#FAF6EF" emissive="#0E5E4E" emissiveIntensity={0.6} />
      </mesh>

      <mesh ref={dot3Ref}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color="#FAF6EF" emissive="#C98F2B" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}
