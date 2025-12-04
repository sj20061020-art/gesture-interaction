import React, { useRef, useEffect } from 'react';
import { HandResults } from '../types';

declare var drawConnectors: any;
declare var drawLandmarks: any;
declare var HAND_CONNECTIONS: any;

interface HandOverlayProps {
  results: HandResults | null;
}

const HandOverlay: React.FC<HandOverlayProps> = ({ results }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !results) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Set canvas size to match display size if needed, though usually fixed by CSS
    // Assuming parent container sizing for now.

    if (results.multiHandLandmarks) {
      for (const landmarks of results.multiHandLandmarks) {
        // Draw Connectors (Bones)
        drawConnectors(ctx, landmarks, HAND_CONNECTIONS, {
            color: '#00FFFF', 
            lineWidth: 2
        });
        
        // Draw Landmarks (Joints)
        drawLandmarks(ctx, landmarks, {
            color: '#FFFFFF', 
            lineWidth: 1, 
            radius: 3
        });
      }
    }
    ctx.restore();

  }, [results]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
        if (canvasRef.current) {
            canvasRef.current.width = window.innerWidth;
            canvasRef.current.height = window.innerHeight;
        }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // Init
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <canvas 
        ref={canvasRef} 
        className="absolute inset-0 z-20 pointer-events-none transform -scale-x-100" 
        style={{ width: '100%', height: '100%' }}
    />
  );
};

export default HandOverlay;
