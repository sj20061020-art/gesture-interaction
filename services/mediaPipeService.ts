import { ParticleState, HandResults, Landmark } from '../types';

// Declare globals loaded via script tags
declare var Hands: any;
declare var Camera: any;

export class MediaPipeService {
  private hands: any;
  private camera: any;
  private onResultsCallback: (state: ParticleState, rawData: HandResults) => void;
  private previousCenter: { x: number, y: number } | null = null;
  
  // Smoothing variables
  private lastExpansion = 0;
  private lastRotation = 0;
  private lastDispersion = 0;

  constructor(onResults: (state: ParticleState, rawData: HandResults) => void) {
    this.onResultsCallback = onResults;
    this.initMediaPipe();
  }

  private initMediaPipe() {
    this.hands = new Hands({locateFile: (file: string) => {
      return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }});

    this.hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    this.hands.onResults(this.processResults.bind(this));
  }

  public async start(videoElement: HTMLVideoElement) {
    if (this.camera) return;

    this.camera = new Camera(videoElement, {
      onFrame: async () => {
        await this.hands.send({image: videoElement});
      },
      width: 1280,
      height: 720
    });

    this.camera.start();
  }

  public stop() {
    if (this.camera) {
      this.camera.stop();
      this.camera = null;
    }
  }

  private processResults(results: HandResults) {
    let expansion = 0; // Default closed
    let rotationSpeed = 0.5; // Default slow idle rotation
    let dispersion = 0;

    const landmarks = results.multiHandLandmarks;

    if (landmarks && landmarks.length > 0) {
      // 1. Calculate Center of Mass of hands
      let centerX = 0;
      let centerY = 0;
      let pointCount = 0;

      landmarks.forEach(hand => {
        hand.forEach(pt => {
          centerX += pt.x;
          centerY += pt.y;
          pointCount++;
        });
      });
      
      const currentCenterX = centerX / pointCount;
      const currentCenterY = centerY / pointCount;

      // 2. DISPERSION (Based on movement velocity)
      if (this.previousCenter) {
        const dx = currentCenterX - this.previousCenter.x;
        const dy = currentCenterY - this.previousCenter.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        // Normalize speed to 0-1 range (empirically, 0.05 is fast movement per frame)
        const instantDispersion = Math.min(dist * 30, 1); 
        // Smooth dispersion
        dispersion = this.lerp(this.lastDispersion, instantDispersion, 0.1);
      }
      this.previousCenter = { x: currentCenterX, y: currentCenterY };


      // 3. TWO HAND LOGIC
      if (landmarks.length === 2) {
        const hand1 = landmarks[0][9]; // Middle finger knuckle (stable point)
        const hand2 = landmarks[1][9];

        // EXPANSION: Distance between hands
        const dist = Math.hypot(hand1.x - hand2.x, hand1.y - hand2.y);
        // Map distance (approx 0.1 to 0.8) to Expansion (0 to 10)
        const targetExpansion = Math.max(0, Math.min(10, (dist - 0.1) * 15));
        expansion = targetExpansion;

        // ROTATION: Angle between hands
        // Calculate angle relative to horizontal
        const angle = Math.atan2(hand2.y - hand1.y, hand2.x - hand1.x);
        // Map angle to rotation speed
        // If angle is 0 (horizontal), speed is 0. If diagonal, spins.
        // We want a "steering wheel" effect. 
        // Let's make it simpler: Delta Y determines rotation.
        const dy = hand2.y - hand1.y; 
        // If hands are level, dy is 0. If right hand is higher (lower y), rotate left.
        // Screen coords: Y increases downwards.
        // Hand 1 (Left in array, but could be right hand physically). 
        // Let's just use raw dy for simple interaction.
        rotationSpeed = -dy * 10; 

      } else if (landmarks.length === 1) {
        // ONE HAND LOGIC
        // Expansion based on "Pinch" (Thumb to Index)
        const hand = landmarks[0];
        const thumbTip = hand[4];
        const indexTip = hand[8];
        const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
        
        // Map 0.02 (closed) -> 0.2 (open) to 0 -> 10
        expansion = Math.max(0, Math.min(10, (pinchDist - 0.05) * 60));
        
        // Rotation based on hand x position
        rotationSpeed = (hand[9].x - 0.5) * 5;
      }
    } else {
        // No hands: Smooth return to idle
        expansion = 0.5;
        rotationSpeed = 0.2;
        dispersion = 0;
        this.previousCenter = null;
    }

    // Apply Smoothing
    this.lastExpansion = this.lerp(this.lastExpansion, expansion, 0.1);
    this.lastRotation = this.lerp(this.lastRotation, rotationSpeed, 0.1);
    this.lastDispersion = this.lerp(this.lastDispersion, dispersion, 0.1);

    this.onResultsCallback({
      expansion: this.lastExpansion,
      rotationSpeed: this.lastRotation,
      dispersion: this.lastDispersion
    }, results);
  }

  private lerp(start: number, end: number, amt: number) {
    return (1 - amt) * start + amt * end;
  }
}
