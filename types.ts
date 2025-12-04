export enum ParticleShape {
  SPHERE = 'SPHERE',
  CUBE = 'CUBE',
  TETRAHEDRON = 'TETRAHEDRON'
}

export enum ColorPalette {
  NEON_CYAN = 'NEON_CYAN',
  SUNSET_FIRE = 'SUNSET_FIRE',
  MATRIX_GREEN = 'MATRIX_GREEN',
  COSMIC_PURPLE = 'COSMIC_PURPLE'
}

export interface ParticleState {
  expansion: number; // 0 to 10
  rotationSpeed: number; // -5 to 5
  dispersion: number; // 0 to 1 (Chaos)
}

export interface AppConfig {
  shape: ParticleShape;
  palette: ColorPalette;
  particleCount: number;
}

// MediaPipe Types
export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface HandResults {
  multiHandLandmarks: Landmark[][];
  multiHandedness: any[];
}
