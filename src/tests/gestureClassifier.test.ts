import { classifyGesture } from "../gestures/gestureClassifier";
import type { HandInput, LandmarkPoint } from "../gestures/types";

function assertEqual(actual: unknown, expected: unknown): void {
  if (actual !== expected) {
    throw new Error(`Expected ${String(expected)}, got ${String(actual)}`);
  }
}

function makeHand(overrides: Partial<Record<number, LandmarkPoint>> = {}, confidence = 0.9): HandInput {
  const landmarks: LandmarkPoint[] = Array.from({ length: 21 }, (_, index) => ({
    x: 0.5 + (index % 4) * 0.015,
    y: 0.62 - Math.floor(index / 4) * 0.035,
    z: 0
  }));
  landmarks[0] = { x: 0.5, y: 0.72, z: 0 };
  landmarks[5] = { x: 0.43, y: 0.56, z: 0 };
  landmarks[9] = { x: 0.5, y: 0.52, z: 0 };
  landmarks[17] = { x: 0.57, y: 0.56, z: 0 };
  for (const [index, point] of Object.entries(overrides)) {
    if (point) landmarks[Number(index)] = point;
  }
  return { landmarks, handedness: "Right", confidence };
}

const openHand = makeHand({
  4: { x: 0.36, y: 0.36 },
  8: { x: 0.44, y: 0.24 },
  12: { x: 0.5, y: 0.2 },
  16: { x: 0.56, y: 0.24 },
  20: { x: 0.64, y: 0.34 }
});
assertEqual(classifyGesture([openHand]).name, "张开手掌");

const pinchHand = makeHand({
  4: { x: 0.46, y: 0.32 },
  8: { x: 0.475, y: 0.335 }
});
assertEqual(classifyGesture([pinchHand]).name, "捏合");

const fistHand = makeHand({
  4: { x: 0.47, y: 0.66 },
  8: { x: 0.49, y: 0.63 },
  12: { x: 0.51, y: 0.63 },
  16: { x: 0.53, y: 0.64 },
  20: { x: 0.55, y: 0.65 }
});
assertEqual(classifyGesture([fistHand]).name, "握拳");

const secondHand = makeHand({ 0: { x: 0.82, y: 0.72 }, 5: { x: 0.76, y: 0.56 }, 9: { x: 0.82, y: 0.52 }, 17: { x: 0.88, y: 0.56 } });
const twoHandGesture = classifyGesture([openHand, secondHand]);
assertEqual(twoHandGesture.name, "双手缩放");
assertEqual(typeof twoHandGesture.twoHandDistance, "number");

console.log("gestureClassifier tests passed");
