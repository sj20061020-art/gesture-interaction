import React, { useEffect, useRef } from 'react';
import { MediaPipeService } from '../services/mediaPipeService';

interface WebcamStreamProps {
  service: MediaPipeService | null;
  active: boolean;
}

const WebcamStream: React.FC<WebcamStreamProps> = ({ service, active }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (active && service && videoRef.current) {
        // MediaPipe Service handles the camera lifecycle via CameraUtils
        service.start(videoRef.current);
    } else if (!active && service) {
        service.stop();
    }
  }, [active, service]);

  return (
    <div className="fixed bottom-4 left-4 z-50 opacity-90 rounded-xl overflow-hidden border border-white/20 shadow-lg w-32 h-24 bg-black pointer-events-none">
       {/* The raw video element required by MediaPipe Camera Utils */}
       {/* We hide the class 'input_video' in css, but let's keep it visible small for debug/feedback */}
       <video 
         ref={videoRef} 
         className="input_video w-full h-full object-cover transform -scale-x-100" 
         playsInline 
       />
      
      {!active && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-white bg-black/60 backdrop-blur-sm">
          Vision Off
        </div>
      )}
      
      {active && (
         <div className="absolute top-2 right-2 flex gap-1">
             <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_5px_#00ff00]" />
         </div>
      )}
    </div>
  );
};

export default WebcamStream;
