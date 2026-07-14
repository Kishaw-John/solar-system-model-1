import * as THREE from "three";
import { SCENE_CONFIG } from "../utils/config";
import { getSafePixelRatio, getStarCount } from "../utils/performance";
import { createPlanet, type PlanetObject } from "./createPlanet";
import { PLANETS, type PlanetData } from "./planetData";

export class SolarSystem {
  readonly scene = new THREE.Scene();
  readonly renderer: THREE.WebGLRenderer;
  readonly root = new THREE.Group();
  readonly planets: PlanetObject[] = [];
  readonly raycaster = new THREE.Raycaster();
  readonly pointer = new THREE.Vector2();

  private readonly sun: THREE.Mesh;
  private readonly sunGlow: THREE.Sprite;
  private readonly clock = new THREE.Clock();
  private animationScale = 1;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(getSafePixelRatio());
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x02040b, 1);

    this.scene.fog = new THREE.FogExp2(0x02040b, 0.006);
    this.scene.add(this.root);
    this.scene.add(new THREE.AmbientLight(0x31415a, 0.42));

    const sunlight = new THREE.PointLight(0xfff1bf, 850, 360, 1.25);
    sunlight.position.set(0, 0, 0);
    this.scene.add(sunlight);

    this.sun = this.createSun();
    this.sunGlow = this.createSunGlow();
    this.root.add(this.sun, this.sunGlow);
    this.root.add(this.createStars());
    this.addPlanets();
  }

  getPlanetById(id: string): PlanetObject | undefined {
    return this.planets.find((planet) => planet.data.id === id);
  }

  setOrbitPaused(paused: boolean): void {
    this.animationScale = paused ? 0 : 1;
  }

  setFocusMode(focused: boolean): void {
    this.animationScale = focused ? SCENE_CONFIG.focusOrbitSpeedScale : 1;
  }

  resize(): void {
    this.renderer.setPixelRatio(getSafePixelRatio());
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  update(): void {
    if (this.disposed) return;
    const delta = Math.min(this.clock.getDelta(), 0.045);
    const elapsed = this.clock.elapsedTime;
    this.sun.rotation.y += delta * 0.08;
    this.sun.scale.setScalar(1 + Math.sin(elapsed * 1.2) * 0.015);
    this.sunGlow.material.opacity = 0.48 + Math.sin(elapsed * 1.4) * 0.06;

    for (const planet of this.planets) {
      planet.pivot.rotation.y += planet.data.orbitSpeed * delta * 60 * SCENE_CONFIG.orbitSpeedScale * this.animationScale;
      planet.mesh.rotation.y += planet.data.rotationSpeed * delta * 60;
      if (planet.atmosphere) planet.atmosphere.rotation.y -= delta * 0.16;
      if (planet.ring) planet.ring.rotation.z += delta * 0.015;
    }
  }

  render(camera: THREE.Camera): void {
    this.renderer.render(this.scene, camera);
  }

  pickPlanet(normalizedX: number, normalizedY: number, camera: THREE.Camera): PlanetObject | undefined {
    this.pointer.set(normalizedX * 2 - 1, -(normalizedY * 2 - 1));
    this.raycaster.setFromCamera(this.pointer, camera);
    const meshes = this.planets.map((planet) => planet.mesh);
    const intersections = this.raycaster.intersectObjects(meshes, false);
    return intersections.length > 0 ? this.planets.find((planet) => planet.mesh === intersections[0]!.object) : undefined;
  }

  setHighlighted(planet: PlanetObject | undefined): void {
    for (const item of this.planets) {
      const material = item.mesh.material;
      if (material instanceof THREE.MeshStandardMaterial) {
        material.emissive.set(item === planet ? item.data.secondaryColor : "#000000");
        material.emissiveIntensity = item === planet ? 0.28 : 0;
      }
    }
  }

  getPlanetWorldPosition(planet: PlanetObject): THREE.Vector3 {
    return planet.mesh.getWorldPosition(new THREE.Vector3());
  }

  dispose(): void {
    this.disposed = true;
    this.renderer.dispose();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Sprite) {
        object.geometry?.dispose();
        const material = object.material;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else material?.dispose();
      }
    });
  }

  private createSun(): THREE.Mesh {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("无法创建太阳纹理");
    const gradient = ctx.createLinearGradient(0, 0, 512, 256);
    gradient.addColorStop(0, "#ffb34f");
    gradient.addColorStop(0.45, "#fff2a4");
    gradient.addColorStop(1, "#ff7b29");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 256);
    ctx.globalAlpha = 0.32;
    for (let i = 0; i < 55; i += 1) {
      ctx.fillStyle = i % 2 ? "#ffffff" : "#d84b1e";
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, Math.random() * 256, Math.random() * 80 + 20, Math.random() * 12 + 3, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(
      new THREE.SphereGeometry(5.4, 96, 48),
      new THREE.MeshBasicMaterial({ map: texture })
    );
  }

  private createSunGlow(): THREE.Sprite {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("无法创建太阳光晕");
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(255, 246, 188, .95)");
    gradient.addColorStop(0.28, "rgba(255, 145, 54, .42)");
    gradient.addColorStop(1, "rgba(255, 120, 28, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(24, 24, 1);
    return sprite;
  }

  private createStars(): THREE.Points {
    const count = getStarCount();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 180 + Math.random() * 520;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const k = i * 3;
      positions[k] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[k + 1] = Math.cos(phi) * radius;
      positions[k + 2] = Math.sin(phi) * Math.sin(theta) * radius;
      const tone = 0.45 + Math.random() * 0.55;
      colors[k] = tone * 0.72;
      colors[k + 1] = tone * 0.82;
      colors[k + 2] = tone;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.72, vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false }));
  }

  private addPlanets(): void {
    for (const data of PLANETS) {
      this.root.add(this.createOrbit(data));
      const planet = createPlanet(data);
      this.planets.push(planet);
      this.root.add(planet.pivot);
    }
  }

  private createOrbit(data: PlanetData): THREE.LineLoop {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i < 256; i += 1) {
      const angle = (i / 256) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * data.orbitRadius, 0, Math.sin(angle) * data.orbitRadius));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color: 0x8fa8c8, transparent: true, opacity: 0.16 });
    return new THREE.LineLoop(geometry, material);
  }
}
