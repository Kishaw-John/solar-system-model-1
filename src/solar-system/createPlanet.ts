import * as THREE from "three";
import type { PlanetData } from "./planetData";

export interface PlanetObject {
  data: PlanetData;
  pivot: THREE.Object3D;
  mesh: THREE.Mesh;
  atmosphere?: THREE.Mesh;
  ring?: THREE.Mesh;
  labelAnchor: THREE.Object3D;
}

function makePlanetTexture(data: PlanetData): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("无法创建行星纹理画布");

  const base = data.color;
  const secondary = data.secondaryColor;
  const gradient = ctx.createLinearGradient(0, 0, 512, 256);
  gradient.addColorStop(0, base);
  gradient.addColorStop(0.48, secondary);
  gradient.addColorStop(1, base);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);

  const stripeCount = data.kind === "类地行星" ? 18 : 38;
  for (let i = 0; i < stripeCount; i += 1) {
    const y = Math.random() * 256;
    const h = data.kind === "类地行星" ? Math.random() * 16 + 4 : Math.random() * 7 + 2;
    ctx.globalAlpha = data.kind === "类地行星" ? 0.16 : 0.28;
    ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#15151a";
    ctx.beginPath();
    ctx.ellipse(256, y, 290, h, Math.sin(i) * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }

  if (data.id === "earth") {
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = data.secondaryColor;
    for (let i = 0; i < 9; i += 1) {
      ctx.beginPath();
      ctx.ellipse(70 + i * 55, 80 + Math.sin(i) * 42, 38, 18, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 14; i += 1) {
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, Math.random() * 256, 28, 7, Math.random(), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (data.id === "jupiter") {
    ctx.globalAlpha = 0.68;
    ctx.fillStyle = "#b8523c";
    ctx.beginPath();
    ctx.ellipse(360, 146, 42, 18, -0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createPlanet(data: PlanetData): PlanetObject {
  const pivot = new THREE.Object3D();
  const geometry = new THREE.SphereGeometry(data.radius, 64, 32);
  const material = new THREE.MeshStandardMaterial({
    map: makePlanetTexture(data),
    roughness: data.kind === "类地行星" ? 0.82 : 0.68,
    metalness: 0.02
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.x = data.orbitRadius;
  mesh.rotation.z = data.axialTilt;
  mesh.name = data.id;
  pivot.add(mesh);

  const labelAnchor = new THREE.Object3D();
  labelAnchor.position.set(data.orbitRadius, data.radius + 1.6, 0);
  pivot.add(labelAnchor);

  let atmosphere: THREE.Mesh | undefined;
  if (data.id === "earth") {
    atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(data.radius * 1.08, 48, 24),
      new THREE.MeshBasicMaterial({
        color: 0x76c7ff,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    atmosphere.position.copy(mesh.position);
    pivot.add(atmosphere);
  }

  let ring: THREE.Mesh | undefined;
  if (data.id === "saturn") {
    ring = new THREE.Mesh(
      new THREE.RingGeometry(data.radius * 1.42, data.radius * 2.35, 128),
      new THREE.MeshBasicMaterial({
        color: 0xd8c48e,
        transparent: true,
        opacity: 0.58,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    ring.position.copy(mesh.position);
    ring.rotation.x = Math.PI / 2.55;
    ring.rotation.z = -0.22;
    pivot.add(ring);
  }

  return { data, pivot, mesh, atmosphere, ring, labelAnchor };
}
