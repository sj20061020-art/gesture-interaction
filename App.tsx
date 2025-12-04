import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, Effects } from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import { extend } from '@react-three/fiber';

import ParticleSystem from './components/ParticleSystem';
import Controls from './components/Controls';
import WebcamStream from './components/WebcamStream';
import HandOverlay from './components/HandOverlay';
import { MediaPipeService } from './services/mediaPipeService';
import { AppConfig, ParticleShape, ColorPalette, ParticleState, HandResults } from './types';

// Extend Three.js for Bloom effect
extend({ UnrealBloomPass });

const App: React.FC = () => {
  // Application Configuration State
  const [config, setConfig] = useState<AppConfig>({
    shape: ParticleShape.SPHERE,
    palette: ColorPalette.NEON_CYAN,
    particleCount: 2000,
  });

  // State driven by AI/Vision
  const [targetState, setTargetState] = useState<ParticleState>({
    expansion: 0.5,
    rotationSpeed: 0.2,
    dispersion: 0,
  });
  
  // Hand Skeleton Data for Visualization
  const [handData, setHandData] = useState<HandResults | null>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [service, setService] = useState<MediaPipeService | null>(null);

  // Initialize Service on mount
  useEffect(() => {
    const mpService = new MediaPipeService((newState: ParticleState, rawData: HandResults) => {
      setTargetState(newState);
      setHandData(rawData);
    });
    setService(mpService);

    return () => {
      mpService.stop();
    };
  }, []);

  const handleConnect = () => {
    setIsConnected(true);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setHandData(null);
    setTargetState({ expansion: 0.5, rotationSpeed: 0.2, dispersion: 0 });
  };

  return (
    <div className="w-full h-full relative bg-black">
      {/* 2D Overlay Layer: Hand Skeletons */}
      {isConnected && <HandOverlay results={handData} />}

      {/* 3D Scene Layer */}
      <Canvas
        camera={{ position: [0, 0, 15], fov: 45 }}
        gl={{ antialias: false }} 
        className="absolute inset-0 z-0"
      >
        <color attach="background" args={['#050505']} />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        
        <ParticleSystem 
          targetState={targetState}
          shape={config.shape}
          palette={config.palette}
          count={config.particleCount}
        />

        <Effects disableGamma>
          {/* @ts-ignore */}
          <unrealBloomPass threshold={0.1} strength={0.8} radius={0.5} />
        </Effects>
        
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 1.5} minPolarAngle={Math.PI / 3}/>
        <Environment preset="city" />
      </Canvas>

      {/* Logic Layer: Webcam Processing */}
      <WebcamStream service={service} active={isConnected} />

      {/* UI Layer */}
      <Controls 
        config={config} 
        setConfig={setConfig} 
        isConnected={isConnected}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        currentState={{
          expansion: targetState.expansion,
          rotation: targetState.rotationSpeed,
          chaos: targetState.dispersion
        }}
      />
    </div>
  );
};

export default App;
