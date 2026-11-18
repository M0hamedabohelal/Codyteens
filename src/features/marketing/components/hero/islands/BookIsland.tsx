'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface IslandProps {
  position: [number, number, number];
  onPointerOver?: () => void;
  onPointerOut?: () => void;
  onClick?: () => void;
}

export function BookIsland({ position, onPointerOver, onPointerOut, onClick }: IslandProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.08;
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
        <meshStandardMaterial color="#FAF6EF" roughness={0.6} />
      </mesh>

      {/* Island Top Rim */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.08, 1.05, 0.06, 32]} />
        <meshStandardMaterial color="#E5DED2" roughness={0.4} />
      </mesh>

      {/* Open Book Object */}
      <group position={[0, 0.25, 0]} rotation={[0.2, 0.4, 0]}>
        {/* Left Page */}
        <mesh position={[-0.26, 0.04, 0]} rotation={[0, 0, 0.12]}>
          <boxGeometry args={[0.48, 0.06, 0.65]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
        </mesh>
        {/* Right Page */}
        <mesh position={[0.26, 0.04, 0]} rotation={[0, 0, -0.12]}>
          <boxGeometry args={[0.48, 0.06, 0.65]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
        </mesh>
        {/* Book Cover / Spine */}
        <mesh position={[0, -0.01, 0]}>
          <boxGeometry args={[1.04, 0.04, 0.68]} />
          <meshStandardMaterial color="#C96442" roughness={0.5} />
        </mesh>
        {/* Ribbon Bookmark */}
        <mesh position={[0, 0.06, 0.18]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.06, 0.02, 0.38]} />
          <meshStandardMaterial color="#0E5E4E" roughness={0.2} />
        </mesh>
      </group>

      {/* Blob Shadow below island */}
      <mesh position={[0, -0.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.8, 1.8]} />
        <meshBasicMaterial color="#17211D" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}
