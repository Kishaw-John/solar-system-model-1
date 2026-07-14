import type { PlanetObject } from "../solar-system/createPlanet";

export interface UIElements {
  modeLabel: HTMLElement;
  controlLabel: HTMLElement;
  gestureToggle: HTMLButtonElement;
  cameraPreviewToggle: HTMLButtonElement;
  orbitToggle: HTMLButtonElement;
  resetView: HTMLButtonElement;
  overview: HTMLButtonElement;
  cardOverview: HTMLButtonElement;
  planetCard: HTMLElement;
  planetIndex: HTMLElement;
  planetName: HTMLElement;
  planetEnglish: HTMLElement;
  planetType: HTMLElement;
  planetDescription: HTMLElement;
  video: HTMLVideoElement;
  cameraPanel: HTMLElement;
  gestureName: HTMLElement;
  gestureConfidence: HTMLElement;
  cursor: HTMLElement;
  message: HTMLElement;
}

function requireElement<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id);
  if (!element || !(element instanceof type)) {
    throw new Error(`缺少页面元素：${id}`);
  }
  return element;
}

export class UIController {
  readonly elements: UIElements;
  private messageTimer = 0;

  constructor() {
    this.elements = {
      modeLabel: requireElement("mode-label", HTMLElement),
      controlLabel: requireElement("control-label", HTMLElement),
      gestureToggle: requireElement("gesture-toggle", HTMLButtonElement),
      cameraPreviewToggle: requireElement("camera-preview-toggle", HTMLButtonElement),
      orbitToggle: requireElement("orbit-toggle", HTMLButtonElement),
      resetView: requireElement("reset-view", HTMLButtonElement),
      overview: requireElement("overview", HTMLButtonElement),
      cardOverview: requireElement("card-overview", HTMLButtonElement),
      planetCard: requireElement("planet-card", HTMLElement),
      planetIndex: requireElement("planet-index", HTMLElement),
      planetName: requireElement("planet-name", HTMLElement),
      planetEnglish: requireElement("planet-english", HTMLElement),
      planetType: requireElement("planet-type", HTMLElement),
      planetDescription: requireElement("planet-description", HTMLElement),
      video: requireElement("camera-video", HTMLVideoElement),
      cameraPanel: document.querySelector(".camera-panel") as HTMLElement,
      gestureName: requireElement("gesture-name", HTMLElement),
      gestureConfidence: requireElement("gesture-confidence", HTMLElement),
      cursor: requireElement("cursor", HTMLElement),
      message: requireElement("message", HTMLElement)
    };
  }

  setMode(mode: "全景模式" | "行星聚焦模式"): void {
    this.elements.modeLabel.textContent = mode;
  }

  setControlMode(mode: "鼠标" | "手势" | "触控"): void {
    this.elements.controlLabel.textContent = mode;
  }

  setGestureEnabled(enabled: boolean): void {
    this.elements.gestureToggle.textContent = enabled ? "关闭手势控制" : "启用手势控制";
  }

  setCameraPreviewVisible(visible: boolean): void {
    this.elements.cameraPanel.classList.toggle("hidden", !visible);
    this.elements.cameraPreviewToggle.textContent = visible ? "隐藏摄像头" : "显示摄像头";
  }

  setOrbitPaused(paused: boolean): void {
    this.elements.orbitToggle.textContent = paused ? "继续公转" : "暂停公转";
  }

  updateGestureStatus(name: string, confidence: number, detail = ""): void {
    this.elements.gestureName.textContent = name;
    this.elements.gestureConfidence.textContent = detail || `置信度 ${(confidence * 100).toFixed(0)}%`;
  }

  moveCursor(x: number, y: number, visible: boolean): void {
    this.elements.cursor.classList.toggle("hidden", !visible);
    this.elements.cursor.style.transform = `translate(${x * window.innerWidth}px, ${y * window.innerHeight}px)`;
  }

  showPlanetCard(planet: PlanetObject, index: number): void {
    this.elements.planetIndex.textContent = `距离太阳第 ${index + 1} 颗行星`;
    this.elements.planetName.textContent = planet.data.chineseName;
    this.elements.planetEnglish.textContent = planet.data.englishName;
    this.elements.planetType.textContent = planet.data.kind;
    this.elements.planetDescription.textContent = planet.data.description;
    this.elements.planetCard.classList.remove("hidden");
  }

  hidePlanetCard(): void {
    this.elements.planetCard.classList.add("hidden");
  }

  showMessage(message: string, duration = 3600): void {
    window.clearTimeout(this.messageTimer);
    this.elements.message.textContent = message;
    this.elements.message.classList.remove("hidden");
    this.messageTimer = window.setTimeout(() => this.elements.message.classList.add("hidden"), duration);
  }
}
