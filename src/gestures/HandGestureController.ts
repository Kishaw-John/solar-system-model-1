import { FilesetResolver, HandLandmarker, type HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { GESTURE_CONFIG } from "../utils/config";
import { classifyGesture } from "./gestureClassifier";
import { GestureSmoothing } from "./gestureSmoothing";
import type { ClassifiedGesture, HandInput, LandmarkPoint } from "./types";

export interface HandGestureCallbacks {
  onGesture: (gesture: ClassifiedGesture) => void;
  onStatus: (name: string, confidence: number, detail?: string) => void;
  onError: (message: string) => void;
}

export class HandGestureController {
  enabled = false;
  private handLandmarker?: HandLandmarker;
  private stream?: MediaStream;
  private rafId = 0;
  private lastDetectionAt = 0;
  private lastVideoTime = -1;
  private readonly smoothing = new GestureSmoothing();

  constructor(
    private readonly video: HTMLVideoElement,
    private readonly callbacks: HandGestureCallbacks
  ) {}

  async start(): Promise<void> {
    if (this.enabled) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      this.callbacks.onError("当前浏览器不支持摄像头访问，请使用鼠标操作。");
      return;
    }
    try {
      this.callbacks.onStatus("加载模型", 0, "正在初始化本地手势识别");
      await this.ensureModel();
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      });
      this.video.srcObject = this.stream;
      await this.video.play();
      this.enabled = true;
      this.callbacks.onStatus("寻找手掌", 0.2, "请让手掌进入画面");
      this.loop();
    } catch (error) {
      this.enabled = false;
      this.stopTracks();
      const message = error instanceof DOMException && error.name === "NotAllowedError"
        ? "摄像头权限被拒绝，鼠标和触控控制仍可完整使用。"
        : "手势控制启动失败，请检查摄像头权限、网络模型资源或浏览器支持。";
      this.callbacks.onError(message);
    }
  }

  stop(): void {
    this.enabled = false;
    cancelAnimationFrame(this.rafId);
    this.stopTracks();
    this.video.srcObject = null;
    this.callbacks.onStatus("未开启", 0, "手势控制已关闭");
  }

  dispose(): void {
    this.stop();
    this.handLandmarker?.close();
  }

  private async ensureModel(): Promise<void> {
    if (this.handLandmarker) return;
    const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm");
    this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numHands: 2,
      minHandDetectionConfidence: 0.55,
      minHandPresenceConfidence: 0.55,
      minTrackingConfidence: 0.55
    });
  }

  private loop = (): void => {
    if (!this.enabled || !this.handLandmarker) return;
    const now = performance.now();
    if (now - this.lastDetectionAt >= GESTURE_CONFIG.detectionIntervalMs && this.video.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = this.video.currentTime;
      this.lastDetectionAt = now;
      const result = this.handLandmarker.detectForVideo(this.video, now);
      this.handleResult(result);
    }
    this.rafId = requestAnimationFrame(this.loop);
  };

  private handleResult(result: HandLandmarkerResult): void {
    const hands: HandInput[] = result.landmarks.map((landmarks, index) => {
      const category = result.handedness[index]?.[0];
      return {
        landmarks: landmarks.map((point): LandmarkPoint => ({ x: point.x, y: point.y, z: point.z })),
        handedness: category?.categoryName === "Left" || category?.categoryName === "Right" ? category.categoryName : "Unknown",
        confidence: category?.score ?? 0.7
      };
    });
    const gesture = this.smoothing.smooth(classifyGesture(hands));
    if (gesture.handsCount === 0) {
      this.callbacks.onStatus("未检测", 0, "没有检测到手，请调整光线或距离");
    } else {
      const detail = gesture.handsCount > 1 ? "双手已识别" : "单手已识别";
      this.callbacks.onStatus(gesture.name, gesture.confidence, detail);
    }
    this.callbacks.onGesture(gesture);
  }

  private stopTracks(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
  }
}
