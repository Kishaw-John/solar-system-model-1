import { GESTURE_CONFIG } from "../utils/config";
import { damp } from "../utils/math";
import type { ClassifiedGesture } from "./types";

export class GestureSmoothing {
  private x = 0.5;
  private y = 0.5;
  private distance = 0.35;

  smooth(input: ClassifiedGesture): ClassifiedGesture {
    this.x = damp(this.x, input.palmCenter.x, GESTURE_CONFIG.smoothing);
    this.y = damp(this.y, input.palmCenter.y, GESTURE_CONFIG.smoothing);
    if (typeof input.twoHandDistance === "number") {
      this.distance = damp(this.distance, input.twoHandDistance, GESTURE_CONFIG.smoothing);
    }
    return {
      ...input,
      palmCenter: { x: this.x, y: this.y },
      twoHandDistance: typeof input.twoHandDistance === "number" ? this.distance : undefined
    };
  }
}
