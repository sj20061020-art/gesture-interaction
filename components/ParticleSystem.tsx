import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleState, ParticleShape, ColorPalette } from '../types';

interface ParticleSystemProps {
  targetState: ParticleState;
  shape: ParticleShape;
  palette: ColorPalette;
  count: number;
}

// Helper to generate color based on palette
const getPaletteColor = (palette: ColorPalette, t: number): THREE.Color => {
  const color = new THREE.Color();
  switch (palette) {
    case ColorPalette.NEON_CYAN:
      color.setHSL(0.5 + t * 0.1, 1, 0.5); // Cyan/Blue range
      break;
    case ColorPalette.SUNSET_FIRE:
      color.setHSL(0.0 + t * 0.15, 1, 0.5); // Red/Orange range
      break;
    case ColorPalette.MATRIX_GREEN:
      color.setHSL(0.3 + t * 0.1, 1, 0.4); // Green range
      break;
    case ColorPalette.COSMIC_PURPLE:
      color.setHSL(0.75 + t * 0.15, 0.8, 0.6); // Purple/Pink
      break;
  }
  return color;
};

const ParticleSystem: React.FC<ParticleSystemProps> = ({ targetState, shape, palette, count }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Interpolated state for smooth animation
  const currentState = useRef<ParticleState>({
    expansion: 0,
    rotationSpeed: 0,
    dispersion: 0
  });

  // Base rotation of the whole system
  const systemRotation = useRef(0);

  // Generate initial particle data
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = 2 + Math.random() * 2; // Base radius shell
      
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);
      
      temp.push({ 
        initialPos: new THREE.Vector3(x, y, z), 
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 0.5
      });
    }
    return temp;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Update loop
  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // 1. Smoothly interpolate current state towards target state (Lerp)
    // Increased lerp factor for snappier response to hand gestures
    const lerpFactor = 10 * delta; 
    currentState.current.expansion = THREE.MathUtils.lerp(currentState.current.expansion, targetState.expansion, lerpFactor);
    currentState.current.rotationSpeed = THREE.MathUtils.lerp(currentState.current.rotationSpeed, targetState.rotationSpeed, lerpFactor);
    currentState.current.dispersion = THREE.MathUtils.lerp(currentState.current.dispersion, targetState.dispersion, lerpFactor);

    // 2. Update System Rotation
    systemRotation.current += currentState.current.rotationSpeed * delta;
    meshRef.current.rotation.y = systemRotation.current;

    // 3. Update Individual Particles
    particles.forEach((particle, i) => {
      const { initialPos, phase, speed } = particle;
      const time = state.clock.getElapsedTime();

      // Expansion Logic - Amplified effect
      const expansionFactor = 1 + (currentState.current.expansion * 0.8); 
      
      // Dispersion (Chaos) Logic - Amplified effect
      const noise = currentState.current.dispersion * 3.0;
      const wanderX = Math.sin(time * speed + phase) * noise;
      const wanderY = Math.cos(time * speed + phase) * noise;
      const wanderZ = Math.sin(time * speed * 1.5 + phase) * noise;

      // Calculate final position
      dummy.position.copy(initialPos)
        .multiplyScalar(expansionFactor)
        .add(new THREE.Vector3(wanderX, wanderY, wanderZ));

      // Rotation relative to center (makes them spin in place slightly)
      dummy.rotation.x = time * speed;
      dummy.rotation.y = time * speed;

      // Scale pulse
      const pulse = 1 + Math.sin(time * 3 + phase) * 0.2;
      dummy.scale.setScalar(pulse);

      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);

      // Dynamic Color Update
      const colorFactor = (Math.sin(time + phase) + 1) / 2; // 0 to 1
      meshRef.current!.setColorAt(i, getPaletteColor(palette, colorFactor));
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  // Geometry switch
  const Geometry = useMemo(() => {
    switch (shape) {
      case ParticleShape.CUBE: return <boxGeometry args={[0.2, 0.2, 0.2]} />;
      case ParticleShape.TETRAHEDRON: return <tetrahedronGeometry args={[0.2]} />;
      case ParticleShape.SPHERE:
      default: return <sphereGeometry args={[0.1, 16, 16]} />;
    }
  }, [shape]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      {Geometry}
      <meshStandardMaterial 
        toneMapped={false} 
        emissiveIntensity={2}
        roughness={0.2}
        metalness={0.8}
      />
    </instancedMesh>
  );
};

export default ParticleSystem;