import { SCENE_CONFIG } from "./config";

export function getSafePixelRatio(): number {
  const ratio = window.devicePixelRatio || 1;
  return Math.min(ratio, SCENE_CONFIG.maxPixelRatio);
}

export function getStarCount(): number {
  const cores = navigator.hardwareConcurrency || 4;
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 760;
  return cores <= 4 || smallScreen ? SCENE_CONFIG.lowPowerStarCount : SCENE_CONFIG.desktopStarCount;
}

export function supportsWebGL(): boolean {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
}
