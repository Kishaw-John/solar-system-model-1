import { GESTURE_CONFIG } from "../utils/config";
import { normalizedDistance } from "../utils/math";
import type { ClassifiedGesture, HandInput, LandmarkPoint } from "./types";

function pointAt(hand: HandInput, index: number): LandmarkPoint {
  const point = hand.landmarks[index];
  if (!point) return { x: 0.5, y: 0.5, z: 0 };
  return point;
}

export function getPalmCenter(hand: HandInput): { x: number; y: number } {
  const wrist = pointAt(hand, 0);
  const indexBase = pointAt(hand, 5);
  const pinkyBase = pointAt(hand, 17);
  return {
    x: (wrist.x + indexBase.x + pinkyBase.x) / 3,
    y: (wrist.y + indexBase.y + pinkyBase.y) / 3
  };
}

export function getPalmScale(hand: HandInput): number {
  return Math.max(normalizedDistance(pointAt(hand, 0), pointAt(hand, 9)), 0.04);
}

export function getOpenness(hand: HandInput): number {
  const wrist = pointAt(hand, 0);
  const scale = getPalmScale(hand);
  const tips = [4, 8, 12, 16, 20].map((index) => pointAt(hand, index));
  const averageDistance = tips.reduce((sum, tip) => sum + normalizedDistance(tip, wrist), 0) / tips.length;
  return averageDistance / scale / 2.35;
}

export function getPinchStrength(hand: HandInput): number {
  const scale = getPalmScale(hand);
  const distance = normalizedDistance(pointAt(hand, 4), pointAt(hand, 8)) / scale;
  return Math.max(0, 1 - distance / GESTURE_CONFIG.pinchThreshold);
}

function isIndexPointing(hand: HandInput): boolean {
  const indexUp = pointAt(hand, 8).y < pointAt(hand, 6).y;
  const middleDown = pointAt(hand, 12).y > pointAt(hand, 10).y;
  const ringDown = pointAt(hand, 16).y > pointAt(hand, 14).y;
  const pinkyDown = pointAt(hand, 20).y > pointAt(hand, 18).y;
  return indexUp && middleDown && ringDown && pinkyDown;
}

export function classifyGesture(hands: HandInput[]): ClassifiedGesture {
  if (hands.length === 0) {
    return {
      name: "未检测",
      confidence: 0,
      palmCenter: { x: 0.5, y: 0.5 },
      indexTip: { x: 0.5, y: 0.5 },
      pinchStrength: 0,
      openness: 0,
      handsCount: 0
    };
  }

  const primary = hands[0]!;
  const palmCenter = getPalmCenter(primary);
  const indexTip = pointAt(primary, 8);
  const openness = getOpenness(primary);
  const pinchStrength = getPinchStrength(primary);
  const confidence = primary.confidence;

  if (hands.length >= 2) {
    const secondCenter = getPalmCenter(hands[1]!);
    return {
      name: "双手缩放",
      confidence: Math.min(confidence, hands[1]!.confidence),
      palmCenter,
      indexTip,
      pinchStrength,
      openness,
      twoHandDistance: normalizedDistance(palmCenter, secondCenter),
      handsCount: hands.length
    };
  }

  let name: ClassifiedGesture["name"] = "张开手掌";
  if (confidence < GESTURE_CONFIG.minConfidence) name = "光线不足";
  else if (openness < GESTURE_CONFIG.fistThreshold) name = "握拳";
  else if (pinchStrength > 0.42) name = "捏合";
  else if (isIndexPointing(primary)) name = "食指指向";

  return {
    name,
    confidence,
    palmCenter,
    indexTip: { x: indexTip.x, y: indexTip.y },
    pinchStrength,
    openness,
    handsCount: hands.length
  };
}
