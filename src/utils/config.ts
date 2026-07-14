export const SCENE_CONFIG = {
  minCameraDistance: 22,
  maxCameraDistance: 185,
  overviewDistance: 118,
  overviewPitch: -0.34,
  overviewYaw: -0.42,
  focusTransitionSpeed: 0.065,
  rotationDamping: 0.12,
  zoomDamping: 0.1,
  orbitSpeedScale: 0.55,
  focusOrbitSpeedScale: 0.14,
  maxPixelRatio: 2,
  desktopStarCount: 2600,
  lowPowerStarCount: 1400,
  raycastRadiusMultiplier: 1.35
} as const;

export const GESTURE_CONFIG = {
  deadZone: 0.045,
  rotationSensitivity: 1.7,
  zoomSensitivity: 90,
  pinchThreshold: 0.34,
  openPalmThreshold: 0.62,
  fistThreshold: 0.28,
  fistHoldMs: 600,
  selectionCooldownMs: 900,
  detectionIntervalMs: 80,
  smoothing: 0.28,
  minConfidence: 0.45
} as const;
