'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface IslandProps {
  position: [number, number, number];
  isHovered?: boolean;
  onPointerOver?: () => void;
  onPointerOut?: () => void;
  onClick?: () => void;
}

export function BookIsland({
  position,
  isHovered = false,
  onPointerOver,
  onPointerOut,
  onClick,
}: IslandProps) {
  const groupRef = useRef<THREE.Group>(null);
  const sparkRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      const targetY = position[1] + (isHovered ? 0.22 : 0) + Math.sin(t * 1.6) * 0.07;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
    if (sparkRef.current) {
      const t = state.clock.getElapsedTime();
      sparkRef.current.rotation.y = t * 0.8;
      sparkRef.current.position.y = 0.58 + Math.sin(t * 2.2) * 0.05;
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
      {/* 1. Platform Base: Dual-tier beveled floating island */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[1.15, 0.85, 0.36, 36]} />
        <meshStandardMaterial
          color="#FAF6EF"
          roughness={0.4}
          metalness={0.05}
        />
      </mesh>

      {/* Top Polished Stone Rim */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.18, 1.15, 0.08, 36]} />
        <meshStandardMaterial
          color="#E8DFD0"
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>

      {/* Terracotta Decorative Inlay Ring */}
      <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 0.98, 36]} />
        <meshBasicMaterial color="#C96442" opacity={0.65} transparent />
      </mesh>

      {/* 2. Open 3D Academic Book */}
      <group position={[0, 0.26, 0]} rotation={[0.22, 0.35, 0]}>
        {/* Book Hardcover Spine & Base */}
        <mesh position={[0, -0.015, 0]}>
          <boxGeometry args={[1.16, 0.04, 0.76]} />
          <meshStandardMaterial color="#9A4A31" roughness={0.4} metalness={0.2} />
        </mesh>

        {/* Left Open Page Block */}
        <mesh position={[-0.29, 0.06, 0]} rotation={[0, 0, 0.14]}>
          <boxGeometry args={[0.54, 0.08, 0.72]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>

        {/* Right Open Page Block */}
        <mesh position={[0.29, 0.06, 0]} rotation={[0, 0, -0.14]}>
          <boxGeometry args={[0.54, 0.08, 0.72]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>

        {/* Top Floating Paper Curves for Realism */}
        <mesh position={[-0.28, 0.11, 0]} rotation={[0, 0, 0.16]}>
          <boxGeometry args={[0.49, 0.015, 0.68]} />
          <meshStandardMaterial color="#FDFBF7" roughness={0.3} />
        </mesh>
        <mesh position={[0.28, 0.11, 0]} rotation={[0, 0, -0.16]}>
          <boxGeometry args={[0.49, 0.015, 0.68]} />
          <meshStandardMaterial color="#FDFBF7" roughness={0.3} />
        </mesh>

        {/* Gold Page Edge Accent */}
        <mesh position={[0.55, 0.06, 0]}>
          <boxGeometry args={[0.015, 0.07, 0.71]} />
          <meshStandardMaterial color="#C98F2B" metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh position={[-0.55, 0.06, 0]}>
          <boxGeometry args={[0.015, 0.07, 0.71]} />
          <meshStandardMaterial color="#C98F2B" metalness={0.6} roughness={0.2} />
        </mesh>

        {/* Emerald Bookmark Ribbon */}
        <mesh position={[0, 0.08, 0.22]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.07, 0.02, 0.42]} />
          <meshStandardMaterial color="#0E5E4E" roughness={0.3} metalness={0.1} />
        </mesh>
      </group>

      {/* 3. Floating Knowledge Crystals / Sparkles */}
      <group ref={sparkRef} position={[0, 0.6, 0]}>
        <mesh position={[0.3, 0, 0.1]} rotation={[0.4, 0.4, 0.4]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color="#C98F2B" roughness={0.1} metalness={0.8} />
        </mesh>
        <mesh position={[-0.32, 0.08, -0.1]} rotation={[0.2, 0.8, 0.1]}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial color="#C96442" roughness={0.1} metalness={0.7} />
        </mesh>
      </group>

      {/* 4. Glowing Base Ring (Glow Halo) */}
      <mesh position={[0, -0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 1.25, 32]} />
        <meshBasicMaterial
          color="#C96442"
          transparent
          opacity={isHovered ? 0.45 : 0.2}
        />
      </mesh>

      {/* 5. Soft Ground Shadow */}
      <mesh position={[0, -0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 2.4]} />
        <meshBasicMaterial color="#17211D" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}
