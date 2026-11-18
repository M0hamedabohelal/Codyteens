'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { IslandProps } from './BookIsland';

export function CodeIsland({
  position,
  isHovered = false,
  onPointerOver,
  onPointerOut,
  onClick,
}: IslandProps) {
  const groupRef = useRef<THREE.Group>(null);
  const chipsRef = useRef<THREE.Group>(null);
  const cursorRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      const targetY = position[1] + (isHovered ? 0.22 : 0) + Math.sin(t * 1.6 + 1.2) * 0.08;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.1);
    }
    if (chipsRef.current) {
      const t = state.clock.getElapsedTime();
      chipsRef.current.position.y = 0.65 + Math.sin(t * 2.0) * 0.04;
    }
    if (cursorRef.current) {
      const t = state.clock.getElapsedTime();
      cursorRef.current.visible = Math.floor(t * 3) % 2 === 0;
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
        <cylinderGeometry args={[1.22, 0.92, 0.36, 36]} />
        <meshStandardMaterial
          color="#EDF7F2"
          roughness={0.4}
          metalness={0.05}
        />
      </mesh>

      {/* Emerald Top Stone Rim */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.25, 1.22, 0.08, 36]} />
        <meshStandardMaterial
          color="#BFEADB"
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>

      {/* Emerald Inlay Ring */}
      <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.95, 1.05, 36]} />
        <meshBasicMaterial color="#0E5E4E" opacity={0.65} transparent />
      </mesh>

      {/* 2. Developer Terminal Console */}
      <group position={[0, 0.26, 0]} rotation={[0.2, -0.25, 0]}>
        {/* Terminal Chassis Body */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.15, 0.14, 0.8]} />
          <meshStandardMaterial color="#0E241E" roughness={0.3} metalness={0.4} />
        </mesh>

        {/* Glow Screen Surface */}
        <mesh position={[0, 0.075, 0]}>
          <boxGeometry args={[1.04, 0.02, 0.7]} />
          <meshStandardMaterial
            color="#081814"
            roughness={0.2}
            metalness={0.1}
          />
        </mesh>

        {/* Screen Top Header Bar */}
        <mesh position={[0, 0.088, -0.28]}>
          <boxGeometry args={[0.96, 0.01, 0.06]} />
          <meshStandardMaterial color="#14352D" />
        </mesh>
        {/* Window control dots (red, yellow, green) */}
        <mesh position={[-0.42, 0.095, -0.28]}>
          <sphereGeometry args={[0.016, 12, 12]} />
          <meshBasicMaterial color="#EF4444" />
        </mesh>
        <mesh position={[-0.37, 0.095, -0.28]}>
          <sphereGeometry args={[0.016, 12, 12]} />
          <meshBasicMaterial color="#F59E0B" />
        </mesh>
        <mesh position={[-0.32, 0.095, -0.28]}>
          <sphereGeometry args={[0.016, 12, 12]} />
          <meshBasicMaterial color="#10B981" />
        </mesh>

        {/* 3D Code Symbol: < / > */}
        <group position={[0, 0.16, 0.02]}>
          {/* Left Bracket < */}
          <group position={[-0.26, 0, 0]}>
            <mesh position={[0, 0.075, 0]} rotation={[0, 0, 0.55]}>
              <boxGeometry args={[0.05, 0.22, 0.05]} />
              <meshStandardMaterial color="#34D399" roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.075, 0]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.05, 0.22, 0.05]} />
              <meshStandardMaterial color="#34D399" roughness={0.2} />
            </mesh>
          </group>

          {/* Slash / */}
          <mesh position={[0, 0, 0]} rotation={[0, 0, 0.35]}>
            <boxGeometry args={[0.045, 0.28, 0.05]} />
            <meshStandardMaterial color="#FBBF24" roughness={0.2} />
          </mesh>

          {/* Right Bracket > */}
          <group position={[0.26, 0, 0]}>
            <mesh position={[0, 0.075, 0]} rotation={[0, 0, -0.55]}>
              <boxGeometry args={[0.05, 0.22, 0.05]} />
              <meshStandardMaterial color="#34D399" roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.075, 0]} rotation={[0, 0, 0.55]}>
              <boxGeometry args={[0.05, 0.22, 0.05]} />
              <meshStandardMaterial color="#34D399" roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* Blinking Cursor */}
        <mesh ref={cursorRef} position={[0.34, 0.09, 0.16]}>
          <boxGeometry args={[0.03, 0.01, 0.12]} />
          <meshBasicMaterial color="#34D399" />
        </mesh>
      </group>

      {/* 3. Floating Syntax Chips (Python Orange & Gold) */}
      <group ref={chipsRef} position={[0, 0.65, 0]}>
        {/* def function chip */}
        <mesh position={[-0.38, 0.04, 0.12]} rotation={[0.2, 0.4, 0.1]}>
          <boxGeometry args={[0.26, 0.08, 0.04]} />
          <meshStandardMaterial color="#F97316" roughness={0.3} metalness={0.2} />
        </mesh>
        {/* print() chip */}
        <mesh position={[0.36, -0.02, -0.1]} rotation={[-0.1, 0.5, 0.2]}>
          <boxGeometry args={[0.24, 0.07, 0.04]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.3} metalness={0.2} />
        </mesh>
      </group>

      {/* 4. Glowing Base Ring */}
      <mesh position={[0, -0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.35, 32]} />
        <meshBasicMaterial
          color="#0E5E4E"
          transparent
          opacity={isHovered ? 0.45 : 0.22}
        />
      </mesh>

      {/* 5. Ground Shadow */}
      <mesh position={[0, -0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 2.5]} />
        <meshBasicMaterial color="#17211D" transparent opacity={0.12} />
      </mesh>
    </group>
  );
}
