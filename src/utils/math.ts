import * as THREE from "three";

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function damp(current: number, target: number, factor: number): number {
  return current + (target - current) * clamp(factor, 0, 1);
}

export function dampVector(current: THREE.Vector3, target: THREE.Vector3, factor: number): THREE.Vector3 {
  current.x = damp(current.x, target.x, factor);
  current.y = damp(current.y, target.y, factor);
  current.z = damp(current.z, target.z, factor);
  return current;
}

export function applyDeadZone(value: number, deadZone: number): number {
  if (Math.abs(value) < deadZone) return 0;
  return value > 0 ? value - deadZone : value + deadZone;
}

export function normalizedDistance(a: { x: number; y: number; z?: number }, b: { x: number; y: number; z?: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.hypot(dx, dy, dz);
}
