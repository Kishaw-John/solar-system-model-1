import "./style.css";
import { GESTURE_CONFIG } from "./utils/config";
import { supportsWebGL } from "./utils/performance";
import { CameraController } from "./solar-system/cameraController";
import { InteractionManager } from "./solar-system/interactionManager";
import { SolarSystem } from "./solar-system/SolarSystem";
import { UIController } from "./ui/UIController";
import { HandGestureController } from "./gestures/HandGestureController";
import type { ClassifiedGesture } from "./gestures/types";

const canvas = document.getElementById("solar-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("缺少太阳系画布");
}

const ui = new UIController();

if (!supportsWebGL()) {
  ui.showMessage("当前浏览器不支持 WebGL，无法显示 3D 太阳系。请更新浏览器或开启硬件加速。", 10000);
  throw new Error("WebGL unsupported");
}

const solarSystem = new SolarSystem(canvas);
const cameraController = new CameraController(window.innerWidth / window.innerHeight);
const interaction = new InteractionManager(canvas, solarSystem, cameraController, ui);
interaction.attach();

let orbitPaused = false;
let cameraPreviewVisible = true;
let lastTwoHandDistance: number | undefined;
let lastSelectionAt = 0;
let fistStartedAt = 0;
let animationId = 0;
let pageVisible = true;

const gestureController = new HandGestureController(ui.elements.video, {
  onGesture: handleGesture,
  onStatus: (name, confidence, detail) => ui.updateGestureStatus(name, confidence, detail),
  onError: (message) => {
    ui.showMessage(message, 6200);
    ui.setGestureEnabled(false);
    ui.updateGestureStatus("未开启", 0, "鼠标控制可用");
  }
});

function handleGesture(gesture: ClassifiedGesture): void {
  if (!gestureController.enabled) return;
  if (gesture.name === "未检测" || gesture.name === "光线不足") {
    ui.moveCursor(0.5, 0.5, false);
    return;
  }

  if (gesture.name === "双手缩放" && typeof gesture.twoHandDistance === "number") {
    if (typeof lastTwoHandDistance === "number") {
      interaction.handleGestureZoom(gesture.twoHandDistance - lastTwoHandDistance);
    }
    lastTwoHandDistance = gesture.twoHandDistance;
    return;
  }
  lastTwoHandDistance = undefined;

  if (gesture.name === "张开手掌") {
    interaction.handleGestureRotation(gesture.palmCenter.x, gesture.palmCenter.y);
    fistStartedAt = 0;
  }

  const canPoint = gesture.name === "食指指向" || gesture.name === "捏合";
  ui.moveCursor(gesture.indexTip.x, gesture.indexTip.y, canPoint);
  if (canPoint) {
    const now = performance.now();
    const isPinching = gesture.name === "捏合" && now - lastSelectionAt > GESTURE_CONFIG.selectionCooldownMs;
    const before = interaction.selectedPlanet;
    interaction.updateGestureCursor(gesture.indexTip.x, gesture.indexTip.y, isPinching);
    if (isPinching && before !== interaction.selectedPlanet) lastSelectionAt = now;
  }

  if (gesture.name === "握拳") {
    if (fistStartedAt === 0) fistStartedAt = performance.now();
    if (performance.now() - fistStartedAt > GESTURE_CONFIG.fistHoldMs) {
      interaction.overview();
      fistStartedAt = 0;
    }
  } else {
    fistStartedAt = 0;
  }
}

function animate(): void {
  animationId = requestAnimationFrame(animate);
  if (!pageVisible) return;
  if (interaction.selectedPlanet) {
    cameraController.focusOn(solarSystem.getPlanetWorldPosition(interaction.selectedPlanet), interaction.selectedPlanet.data.radius);
  }
  solarSystem.update();
  cameraController.update();
  solarSystem.render(cameraController.camera);
}

ui.elements.gestureToggle.addEventListener("click", async () => {
  if (gestureController.enabled) {
    gestureController.stop();
    ui.setGestureEnabled(false);
    ui.setControlMode("鼠标");
    ui.moveCursor(0.5, 0.5, false);
  } else {
    await gestureController.start();
    ui.setGestureEnabled(gestureController.enabled);
    if (gestureController.enabled) ui.setControlMode("手势");
  }
});

ui.elements.cameraPreviewToggle.addEventListener("click", () => {
  cameraPreviewVisible = !cameraPreviewVisible;
  ui.setCameraPreviewVisible(cameraPreviewVisible);
});

ui.elements.orbitToggle.addEventListener("click", () => {
  orbitPaused = !orbitPaused;
  solarSystem.setOrbitPaused(orbitPaused);
  ui.setOrbitPaused(orbitPaused);
});

ui.elements.resetView.addEventListener("click", () => interaction.resetView());
ui.elements.overview.addEventListener("click", () => interaction.overview());
ui.elements.cardOverview.addEventListener("click", () => interaction.overview());

window.addEventListener("resize", () => {
  solarSystem.resize();
  cameraController.resize(window.innerWidth / window.innerHeight);
});

document.addEventListener("visibilitychange", () => {
  pageVisible = !document.hidden;
});

window.addEventListener("beforeunload", () => {
  cancelAnimationFrame(animationId);
  gestureController.dispose();
  interaction.detach();
  solarSystem.dispose();
});

ui.showMessage("鼠标拖动旋转，滚轮缩放，点击行星聚焦。需要手势时请点击右上角启用。", 5200);
animate();
