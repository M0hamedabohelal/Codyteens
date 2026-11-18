'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IslandProps } from './BookIsland';

export function ProgressIsland({
  position,
  isHovered = false,
  onPointerOver,
  onPointerOut,
  onClick,
}: IslandProps) {
  const groupRef = useRef<THREE.Group>(null);
  const trophyRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      const targetY = position[1] + (isHovered ? 0.22 : 0) + Math.sin(t * 1.6 + 2.4) * 0.08;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
    if (trophyRef.current) {
      const t = state.clock.getElapsedTime();
      trophyRef.current.rotation.y = t * 1.2;
      trophyRef.current.position.y = 0.85 + Math.sin(t * 2.5) * 0.05;
    }
    if (ringRef.current) {
      const t = state.clock.getElapsedTime();
      ringRef.current.rotation.z = -t * 0.6;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onPointerOver?.();
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onPointerOut?.();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
    >
      {/* 1. Platform Base */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[1.15, 0.85, 0.36, 36]} />
        <meshStandardMaterial
          color="#FFFDF5"
          roughness={0.4}
          metalness={0.05}
        />
      </mesh>

      {/* Gold Top Stone Rim */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.18, 1.15, 0.08, 36]} />
        <meshStandardMaterial
          color="#FDE68A"
          roughness={0.25}
          metalness={0.25}
        />
      </mesh>

      {/* Golden Inlay Ring */}
      <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.0, 36]} />
        <meshBasicMaterial color="#C98F2B" opacity={0.65} transparent />
      </mesh>

      {/* 2. Stepped Podium */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.78, 0.85, 0.16, 32]} />
        <meshStandardMaterial color="#FAF6EF" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.56, 0.64, 0.12, 32]} />
        <meshStandardMaterial color="#C98F2B" roughness={0.25} metalness={0.4} />
      </mesh>

      {/* 3. School Tablet Device */}
      <group position={[0, 0.36, 0.04]} rotation={[0.42, 0, 0]}>
        {/* Tablet Slate Chassis */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.82, 0.04, 0.58]} />
          <meshStandardMaterial color="#1E293B" roughness={0.2} metalness={0.6} />
        </mesh>
        {/* Glowing Tablet Screen */}
        <mesh position={[0, 0.022, 0]}>
          <boxGeometry args={[0.74, 0.01, 0.5]} />
          <meshStandardMaterial
            color="#0E5E4E"
            roughness={0.15}
            metalness={0.2}
          />
        </mesh>
        {/* Exam Score 100% / Checkmark Badge on Tablet Screen */}
        <mesh position={[0, 0.03, 0]}>
          <circleGeometry args={[0.12, 24]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
      </group>

      {/* 4. Floating Rotating Golden Trophy & Award Stars */}
      <group ref={trophyRef} position={[0, 0.85, 0]}>
        {/* Golden Cup Base */}
        <mesh position={[0, -0.12, 0]}>
          <cylinderGeometry args={[0.07, 0.12, 0.04, 16]} />
          <meshStandardMaterial color="#EAB308" metalness={0.7} roughness={0.2} />
        </mesh>
        {/* Stem */}
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.08, 12]} />
          <meshStandardMaterial color="#EAB308" metalness={0.7} roughness={0.2} />
        </mesh>
        {/* Cup Bowl */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.15, 0.06, 0.2, 20]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.15} />
        </mesh>
        {/* Floating Top Star */}
        <mesh position={[0, 0.28, 0]} rotation={[0.2, 0.2, 0]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color="#FFFBEB" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Rotating Aura Ring around Trophy */}
      <mesh ref={ringRef} position={[0, 0.85, 0]} rotation={[1.1, 0.4, 0]}>
        <torusGeometry args={[0.34, 0.012, 12, 36]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* 5. Glowing Base Ring */}
      <mesh position={[0, -0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 1.25, 32]} />
        <meshBasicMaterial
          color="#C98F2B"
          transparent
          opacity={isHovered ? 0.45 : 0.2}
        />
      </mesh>

      {/* 6. Soft Ground Shadow */}
      <mesh position={[0, -0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 2.4]} />
        <meshBasicMaterial color="#17211D" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}
