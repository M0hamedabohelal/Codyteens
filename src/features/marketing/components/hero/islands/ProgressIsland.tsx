'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IslandProps } from './BookIsland';

export function ProgressIsland({ position, onPointerOver, onPointerOut, onClick }: IslandProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.position.y = position[1] + Math.sin(t * 1.5 + 2.4) * 0.08;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onClick={onClick}
    >
      {/* Platform Island Base */}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[1.05, 0.9, 0.35, 32]} />
        <meshStandardMaterial color="#FAF0D7" roughness={0.5} />
      </mesh>

      {/* Island Top Rim */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.08, 1.05, 0.06, 32]} />
        <meshStandardMaterial color="#E8D7B0" roughness={0.4} />
      </mesh>

      {/* Podium Steps */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.65, 0.72, 0.12, 24]} />
        <meshStandardMaterial color="#FAF6EF" roughness={0.3} />
      </mesh>

      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.42, 0.48, 0.1, 24]} />
        <meshStandardMaterial color="#C98F2B" roughness={0.2} metalness={0.2} />
      </mesh>

      {/* Flagpole */}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.85, 12]} />
        <meshStandardMaterial color="#17211D" roughness={0.2} />
      </mesh>

      {/* Flag Finial Ball */}
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#C98F2B" roughness={0.2} metalness={0.4} />
      </mesh>

      {/* Flag Fabric */}
      <mesh position={[0.22, 0.88, 0]}>
        <boxGeometry args={[0.38, 0.26, 0.02]} />
        <meshStandardMaterial color="#0E5E4E" roughness={0.4} />
      </mesh>

      {/* Small Award Stars Floating */}
      <mesh position={[0.22, 0.88, 0.03]}>
        <boxGeometry args={[0.08, 0.08, 0.01]} />
        <meshStandardMaterial color="#C98F2B" roughness={0.2} />
      </mesh>

      {/* Blob Shadow below island */}
      <mesh position={[0, -0.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.8, 1.8]} />
        <meshBasicMaterial color="#17211D" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}
