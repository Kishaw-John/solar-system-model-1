import { GESTURE_CONFIG } from "../utils/config";
import { applyDeadZone, clamp } from "../utils/math";
import type { UIController } from "../ui/UIController";
import { CameraController } from "./cameraController";
import type { PlanetObject } from "./createPlanet";
import { PLANETS } from "./planetData";
import { SolarSystem } from "./SolarSystem";

export class InteractionManager {
  selectedPlanet?: PlanetObject;
  highlightedPlanet?: PlanetObject;

  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private lastTouchDistance?: number;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly solarSystem: SolarSystem,
    private readonly cameraController: CameraController,
    private readonly ui: UIController
  ) {}

  attach(): void {
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
    this.canvas.addEventListener("pointercancel", this.onPointerUp);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.canvas.addEventListener("click", this.onClick);
    this.canvas.addEventListener("touchmove", this.onTouchMove, { passive: false });
    this.canvas.addEventListener("touchend", this.onTouchEnd);
  }

  detach(): void {
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointercancel", this.onPointerUp);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.canvas.removeEventListener("click", this.onClick);
    this.canvas.removeEventListener("touchmove", this.onTouchMove);
    this.canvas.removeEventListener("touchend", this.onTouchEnd);
  }

  focusPlanet(planet: PlanetObject): void {
    this.selectedPlanet = planet;
    const position = this.solarSystem.getPlanetWorldPosition(planet);
    this.cameraController.focusOn(position, planet.data.radius);
    this.solarSystem.setFocusMode(true);
    this.ui.setMode("行星聚焦模式");
    this.ui.showPlanetCard(planet, PLANETS.findIndex((item) => item.id === planet.data.id));
  }

  overview(): void {
    this.selectedPlanet = undefined;
    this.cameraController.overview();
    this.solarSystem.setFocusMode(false);
    this.ui.setMode("全景模式");
    this.ui.hidePlanetCard();
  }

  resetView(): void {
    this.cameraController.reset();
  }

  handleGestureRotation(centerX: number, centerY: number): void {
    const dx = applyDeadZone(centerX - 0.5, GESTURE_CONFIG.deadZone);
    const dy = applyDeadZone(centerY - 0.5, GESTURE_CONFIG.deadZone);
    this.cameraController.rotate(-dx * GESTURE_CONFIG.rotationSensitivity * 0.035, -dy * GESTURE_CONFIG.rotationSensitivity * 0.03);
    this.ui.setControlMode("手势");
  }

  handleGestureZoom(distanceDelta: number): void {
    this.cameraController.zoom(-distanceDelta * GESTURE_CONFIG.zoomSensitivity);
    this.ui.setControlMode("手势");
  }

  updateGestureCursor(x: number, y: number, isPinching: boolean): PlanetObject | undefined {
    const planet = this.pickAt(x * window.innerWidth, y * window.innerHeight);
    this.setHighlighted(planet);
    this.ui.moveCursor(x, y, true);
    if (planet && isPinching) this.focusPlanet(planet);
    return planet;
  }

  setHighlighted(planet: PlanetObject | undefined): void {
    this.highlightedPlanet = planet;
    this.solarSystem.setHighlighted(planet);
  }

  private pickAt(clientX: number, clientY: number): PlanetObject | undefined {
    const rect = this.canvas.getBoundingClientRect();
    const x = clamp((clientX - rect.left) / rect.width, 0, 1);
    const y = clamp((clientY - rect.top) / rect.height, 0, 1);
    return this.solarSystem.pickPlanet(x, y, this.cameraController.camera);
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === "touch") return;
    this.dragging = true;
    this.lastX = event.clientX;
    this.lastY = event.clientY;
    this.pointerDownX = event.clientX;
    this.pointerDownY = event.clientY;
    this.canvas.setPointerCapture(event.pointerId);
    this.ui.setControlMode("鼠标");
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    const planet = this.pickAt(event.clientX, event.clientY);
    this.setHighlighted(planet);
    if (!this.dragging || event.pointerType === "touch") return;
    const dx = event.clientX - this.lastX;
    const dy = event.clientY - this.lastY;
    this.cameraController.rotate(-dx * 0.006, -dy * 0.0048);
    this.lastX = event.clientX;
    this.lastY = event.clientY;
  };

  private readonly onPointerUp = (): void => {
    this.dragging = false;
  };

  private readonly onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    this.cameraController.zoom(event.deltaY * 0.045);
    this.ui.setControlMode("鼠标");
  };

  private readonly onClick = (event: MouseEvent): void => {
    if (Math.hypot(event.clientX - this.pointerDownX, event.clientY - this.pointerDownY) > 6) return;
    const planet = this.pickAt(event.clientX, event.clientY);
    if (planet) this.focusPlanet(planet);
  };

  private readonly onTouchMove = (event: TouchEvent): void => {
    event.preventDefault();
    this.ui.setControlMode("触控");
    if (event.touches.length === 1) {
      const touch = event.touches[0]!;
      if (this.lastX !== 0 || this.lastY !== 0) {
        this.cameraController.rotate(-(touch.clientX - this.lastX) * 0.006, -(touch.clientY - this.lastY) * 0.0048);
      }
      this.lastX = touch.clientX;
      this.lastY = touch.clientY;
    } else if (event.touches.length >= 2) {
      const a = event.touches[0]!;
      const b = event.touches[1]!;
      const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (this.lastTouchDistance) this.cameraController.zoom((this.lastTouchDistance - distance) * 0.08);
      this.lastTouchDistance = distance;
    }
  };

  private readonly onTouchEnd = (): void => {
    this.lastX = 0;
    this.lastY = 0;
    this.lastTouchDistance = undefined;
  };
}
