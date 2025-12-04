import React from 'react';
import { AppConfig, ParticleShape, ColorPalette } from '../types';

interface ControlsProps {
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
  isConnected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  currentState: { expansion: number; rotation: number; chaos: number };
}

const Controls: React.FC<ControlsProps> = ({ 
  config, 
  setConfig, 
  isConnected, 
  onConnect, 
  onDisconnect,
  currentState 
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tighter drop-shadow-lg">
            AETHER<span className="text-cyan-400">.VIS</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1 max-w-xs">
            Interactive Particle System powered by Gemini Live.
          </p>
        </div>
        
        <button
          onClick={isConnected ? onDisconnect : onConnect}
          className={`px-6 py-2 rounded-full font-bold transition-all duration-300 backdrop-blur-md border ${
            isConnected 
              ? 'bg-red-500/20 border-red-500 text-red-200 hover:bg-red-500/40' 
              : 'bg-cyan-500/20 border-cyan-500 text-cyan-200 hover:bg-cyan-500/40 animate-pulse'
          }`}
        >
          {isConnected ? 'DISCONNECT VISION' : 'INITIALIZE VISION'}
        </button>
      </div>

      {/* Middle Status Indicators (HUD style) */}
      <div className="self-end md:self-center flex flex-col gap-2 w-48 text-right md:text-center pointer-events-none opacity-80">
        <div className="flex justify-between items-center text-xs text-white bg-black/40 p-2 rounded backdrop-blur">
          <span>EXPANSION</span>
          <div className="w-20 h-1 bg-gray-700 rounded-full ml-2 overflow-hidden">
             <div className="h-full bg-cyan-400 transition-all duration-200" style={{ width: `${(currentState.expansion / 10) * 100}%` }} />
          </div>
        </div>
        <div className="flex justify-between items-center text-xs text-white bg-black/40 p-2 rounded backdrop-blur">
          <span>ROTATION</span>
           <div className="w-20 h-1 bg-gray-700 rounded-full ml-2 overflow-hidden relative">
             <div className="absolute left-1/2 w-0.5 h-full bg-white/50 -translate-x-1/2" />
             <div 
                className="h-full bg-purple-400 transition-all duration-200 absolute top-0" 
                style={{ 
                    left: currentState.rotation < 0 ? `${50 + (currentState.rotation/5)*50}%` : '50%',
                    width: `${Math.abs(currentState.rotation/5)*50}%` 
                }} 
             />
          </div>
        </div>
        <div className="flex justify-between items-center text-xs text-white bg-black/40 p-2 rounded backdrop-blur">
          <span>CHAOS</span>
          <div className="w-20 h-1 bg-gray-700 rounded-full ml-2 overflow-hidden">
             <div className="h-full bg-red-400 transition-all duration-200" style={{ width: `${currentState.chaos * 100}%` }} />
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="pointer-events-auto bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col md:flex-row gap-6 max-w-2xl mx-auto w-full">
        
        {/* Shapes */}
        <div className="flex-1">
          <label className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2 block">Geometry</label>
          <div className="flex gap-2">
            {Object.values(ParticleShape).map((shape) => (
              <button
                key={shape}
                onClick={() => setConfig(prev => ({ ...prev, shape }))}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                  config.shape === shape 
                    ? 'bg-white text-black' 
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {shape}
              </button>
            ))}
          </div>
        </div>

        {/* Colors */}
        <div className="flex-1">
          <label className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-2 block">Spectrum</label>
          <div className="flex gap-2">
            {Object.values(ColorPalette).map((palette) => (
              <button
                key={palette}
                onClick={() => setConfig(prev => ({ ...prev, palette }))}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors border ${
                  config.palette === palette 
                    ? 'border-white text-white bg-white/10' 
                    : 'border-transparent text-gray-500 hover:bg-white/5'
                }`}
              >
                {palette.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Controls;
