'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IslandProps } from './BookIsland';

export function CodeIsland({ position, onPointerOver, onPointerOut, onClick }: IslandProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      // slightly offset phase for natural float
      groupRef.current.position.y = position[1] + Math.sin(t * 1.5 + 1.2) * 0.09;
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
        <cylinderGeometry args={[1.1, 0.95, 0.35, 32]} />
        <meshStandardMaterial color="#DDECE5" roughness={0.5} />
      </mesh>

      {/* Island Top Rim */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.12, 1.1, 0.06, 32]} />
        <meshStandardMaterial color="#B8D8CB" roughness={0.4} />
      </mesh>

      {/* Code Console / Screen Platform */}
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[0.9, 0.12, 0.65]} />
        <meshStandardMaterial color="#0E5E4E" roughness={0.3} />
      </mesh>

      {/* Screen Surface */}
      <mesh position={[0, 0.23, 0]}>
        <boxGeometry args={[0.82, 0.02, 0.57]} />
        <meshStandardMaterial color="#17211D" roughness={0.2} />
      </mesh>

      {/* Left Bracket < */}
      <group position={[-0.22, 0.38, 0]} rotation={[0, 0, 0]}>
        <mesh position={[0, 0.1, 0]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[0.07, 0.25, 0.07]} />
          <meshStandardMaterial color="#5BB9A0" roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.1, 0]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.07, 0.25, 0.07]} />
          <meshStandardMaterial color="#5BB9A0" roughness={0.2} />
        </mesh>
      </group>

      {/* Right Bracket > */}
      <group position={[0.22, 0.38, 0]} rotation={[0, 0, 0]}>
        <mesh position={[0, 0.1, 0]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.07, 0.25, 0.07]} />
          <meshStandardMaterial color="#5BB9A0" roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.1, 0]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[0.07, 0.25, 0.07]} />
          <meshStandardMaterial color="#5BB9A0" roughness={0.2} />
        </mesh>
      </group>

      {/* Slash / cursor */}
      <mesh position={[0, 0.38, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.06, 0.28, 0.06]} />
        <meshStandardMaterial color="#C98F2B" roughness={0.2} />
      </mesh>

      {/* Blob Shadow below island */}
      <mesh position={[0, -0.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.9, 1.9]} />
        <meshBasicMaterial color="#17211D" transparent opacity={0.14} />
      </mesh>
    </group>
  );
}
