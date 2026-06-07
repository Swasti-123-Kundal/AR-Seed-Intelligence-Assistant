import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, a } from '@react-spring/three';
import * as THREE from 'three';

// Procedural Plant using React Spring for growth animation
export const ProceduralCrop3D = ({ stage, activeEvent, currentDays }) => {
  const groupRef = useRef();

  // Determine stage progress (0 to 4)
  const progress = stage / 4;

  // React Spring physics for smooth growth interpolation
  const targetScale = 1 + (currentDays / 100);
  
  // Alter physical form based on conditions
  const targetScaleY = activeEvent === 'drought' ? targetScale * 0.7 : activeEvent === 'freeze' ? targetScale * 0.9 : targetScale;
  
  const targetColor = 
    activeEvent === 'heat' ? '#f59e0b' :     // Orange
    activeEvent === 'drought' ? '#b45309' :  // Brown
    activeEvent === 'freeze' ? '#00ffff' :   // Ice Blue
    activeEvent === 'disease' ? '#a855f7' :  // Sickly Purple
    '#00ffd5';                               // Healthy Neon Green

  const { scaleX, scaleY, color } = useSpring({
    scaleX: targetScale,
    scaleY: targetScaleY,
    color: targetColor,
    config: { mass: 1, tension: 120, friction: 14 }
  });

  // Wind Sway Animation
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      // If frozen, stop swaying
      const swayM = activeEvent === 'freeze' ? 0.01 : 1;
      groupRef.current.rotation.x = Math.sin(t * 1.5) * 0.05 * progress * swayM;
      groupRef.current.rotation.z = Math.cos(t * 1.2) * 0.05 * progress * swayM;
    }
  });

  // Procedural geometry nodes
  const nodes = useMemo(() => {
    const arr = [];
    
    // Seed (Stage 0)
    if (stage === 0) {
      arr.push(
        <a.mesh key="seed" position={[0, -0.2, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <a.meshStandardMaterial color="#8b5a2b" emissive="#3e2723" emissiveIntensity={0.2} />
        </a.mesh>
      );
    }

    // Roots / Tubers (Underground)
    if (stage >= 3) {
      const numTubers = Math.floor(progress * 5);
      for(let i=0; i<numTubers; i++) {
        const angle = i * Math.PI * 0.5;
        arr.push(
          <a.mesh key={`tuber-${i}`} position={[Math.cos(angle)*0.4, -0.3 - (i*0.1), Math.sin(angle)*0.4]}>
            <sphereGeometry args={[0.15 + (progress*0.1), 16, 16]} />
            <a.meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} />
          </a.mesh>
        );
      }
    }

    // Stem and Leaves
    const numNodes = Math.max(1, Math.floor(progress * 15));
    for (let i = 0; i < numNodes; i++) {
      const height = (i / numNodes) * 3;
      const angle = i * 2.4; // Fibonacci spiral
      const radius = 0.5 * (1 - i / numNodes);
      
      // Stems
      if (stage > 0) {
        arr.push(
          <a.mesh 
            key={`stem-${i}`} 
            position={[Math.cos(angle) * radius, height, Math.sin(angle) * radius]}
            rotation={[Math.PI/4, angle, 0]}
          >
            <cylinderGeometry args={[0.03, 0.08, 0.6, 8]} />
            <a.meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} wireframe />
          </a.mesh>
        );
      }

      // Leaves (droop if drought)
      if (progress > 0.2 && i % 2 === 0) {
        arr.push(
          <a.mesh 
            key={`leaf-${i}`} 
            position={[Math.cos(angle) * (radius + 0.3), height + 0.1, Math.sin(angle) * (radius + 0.3)]}
            rotation={[activeEvent === 'drought' ? Math.PI/2 : 0, angle, Math.PI/4]}
          >
            <planeGeometry args={[0.4, 0.4]} />
            <a.meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} side={THREE.DoubleSide} transparent opacity={0.8} />
          </a.mesh>
        );
      }

      // Flowers / Fruits
      if (stage >= 2 && i % 4 === 0) {
        arr.push(
          <a.mesh 
            key={`flower-${i}`} 
            position={[Math.cos(angle) * (radius + 0.2), height + 0.4, Math.sin(angle) * (radius + 0.2)]}
          >
            <sphereGeometry args={[stage >= 3 ? 0.15 : 0.1, 8, 8]} />
            <a.meshStandardMaterial color={stage >= 3 ? "#d97706" : "#fff"} emissive={stage >= 3 ? "#d97706" : "#fff"} emissiveIntensity={1} wireframe={stage < 3} />
          </a.mesh>
        );
      }
    }
    return arr;
  }, [progress, color, stage, activeEvent]);

  return (
    <a.group ref={groupRef} scale-x={scaleX} scale-y={scaleY} scale-z={scaleX} position={[0, -1, 0]}>
      {/* Base Main Stem */}
      {stage > 0 && (
        <a.mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 1, 16]} />
          <a.meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} wireframe />
        </a.mesh>
      )}
      
      {/* Soil Level Indicator */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <ringGeometry args={[0.8, 0.85, 32]} />
        <meshBasicMaterial color="#00ffd5" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Procedural Branches */}
      {nodes}
    </a.group>
  );
};

export const ParticleSystem = ({ activeEvent }) => {
  const pointsRef = useRef();

  const particleCount = activeEvent === 'humidity' || activeEvent === 'freeze' ? 300 : 150;
  
  const positions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 1] = Math.random() * 8 - 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return pos;
  }, [particleCount]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.15;
      
      const positions = pointsRef.current.geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        if (activeEvent === 'humidity' || activeEvent === 'freeze') {
          // Rain / Snow falling
          positions[i * 3 + 1] -= (activeEvent === 'freeze' ? 0.02 : 0.05);
          if (positions[i * 3 + 1] < -2) positions[i * 3 + 1] = 6;
        } else if (activeEvent === 'heat') {
          // Heat waves rising
          positions[i * 3 + 1] += 0.03;
          if (positions[i * 3 + 1] > 6) positions[i * 3 + 1] = -2;
        } else {
          // Normal floating
          positions[i * 3 + 1] += Math.sin(t + i) * 0.01;
        }
      }
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const particleColor = 
    activeEvent === 'disease' ? '#a855f7' : // Purple spores
    activeEvent === 'heat' ? '#f97316' :    // Orange heat
    activeEvent === 'freeze' ? '#ffffff' :  // White snow
    activeEvent === 'humidity' ? '#3b82f6' : // Blue rain
    '#00ffd5';                              // Normal green

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.03} color={particleColor} transparent opacity={0.8} blending={THREE.AdditiveBlending} />
    </points>
  );
};
