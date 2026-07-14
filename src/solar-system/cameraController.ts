import * as THREE from "three";
import { SCENE_CONFIG } from "../utils/config";
import { clamp, damp, dampVector } from "../utils/math";

export type CameraMode = "overview" | "focus";

export class CameraController {
  readonly camera: THREE.PerspectiveCamera;
  readonly target = new THREE.Vector3(0, 0, 0);
  mode: CameraMode = "overview";

  private yaw: number = SCENE_CONFIG.overviewYaw;
  private pitch: number = SCENE_CONFIG.overviewPitch;
  private distance: number = SCENE_CONFIG.overviewDistance;
  private targetYaw: number = this.yaw;
  private targetPitch: number = this.pitch;
  private targetDistance: number = this.distance;
  private focusTarget = new THREE.Vector3(0, 0, 0);
  private currentLookAt = new THREE.Vector3(0, 0, 0);

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(48, aspect, 0.1, 1200);
    this.update(1);
  }

  rotate(deltaYaw: number, deltaPitch: number): void {
    this.targetYaw += deltaYaw;
    this.targetPitch = clamp(this.targetPitch + deltaPitch, -1.15, 0.75);
  }

  zoom(delta: number): void {
    this.targetDistance = clamp(this.targetDistance + delta, SCENE_CONFIG.minCameraDistance, SCENE_CONFIG.maxCameraDistance);
  }

  setZoomDistance(distance: number): void {
    this.targetDistance = clamp(distance, SCENE_CONFIG.minCameraDistance, SCENE_CONFIG.maxCameraDistance);
  }

  focusOn(worldPosition: THREE.Vector3, radius: number): void {
    this.mode = "focus";
    this.focusTarget.copy(worldPosition);
    this.targetDistance = clamp(radius * 8.5 + 7, 12, 46);
  }

  overview(): void {
    this.mode = "overview";
    this.focusTarget.set(0, 0, 0);
    this.targetDistance = SCENE_CONFIG.overviewDistance;
    this.targetYaw = SCENE_CONFIG.overviewYaw;
    this.targetPitch = SCENE_CONFIG.overviewPitch;
  }

  reset(): void {
    this.targetYaw = SCENE_CONFIG.overviewYaw;
    this.targetPitch = SCENE_CONFIG.overviewPitch;
    this.targetDistance = this.mode === "overview" ? SCENE_CONFIG.overviewDistance : this.targetDistance;
  }

  resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  update(factor: number = SCENE_CONFIG.focusTransitionSpeed): void {
    this.yaw = damp(this.yaw, this.targetYaw, factor);
    this.pitch = damp(this.pitch, this.targetPitch, factor);
    this.distance = damp(this.distance, this.targetDistance, SCENE_CONFIG.zoomDamping);
    dampVector(this.target, this.mode === "focus" ? this.focusTarget : new THREE.Vector3(0, 0, 0), factor);

    const cosPitch = Math.cos(this.pitch);
    const x = this.target.x + Math.sin(this.yaw) * cosPitch * this.distance;
    const y = this.target.y + Math.sin(this.pitch) * this.distance;
    const z = this.target.z + Math.cos(this.yaw) * cosPitch * this.distance;
    this.camera.position.set(x, y, z);
    dampVector(this.currentLookAt, this.target, 0.18);
    this.camera.lookAt(this.currentLookAt);
  }
}
