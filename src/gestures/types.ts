export interface LandmarkPoint {
  x: number;
  y: number;
  z?: number;
}

export interface HandInput {
  landmarks: LandmarkPoint[];
  handedness: "Left" | "Right" | "Unknown";
  confidence: number;
}

export type GestureName = "未检测" | "张开手掌" | "食指指向" | "捏合" | "握拳" | "双手缩放" | "光线不足";

export interface ClassifiedGesture {
  name: GestureName;
  confidence: number;
  palmCenter: { x: number; y: number };
  indexTip: { x: number; y: number };
  pinchStrength: number;
  openness: number;
  twoHandDistance?: number;
  handsCount: number;
}
