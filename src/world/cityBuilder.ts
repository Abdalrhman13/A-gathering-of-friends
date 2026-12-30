import * as THREE from "three";
import type { BuildingCollider } from "../game/CityMap";
import type { GraphicsQuality } from "../game/types";
import { createAsphaltTextures } from "./textures";
import { addBarrier, addStreetLamp } from "./props";

export interface ProceduralCity {
  group: THREE.Group;
  colliders: BuildingCollider[];
  bounds: THREE.Box3;
}

function plane(
  width: number,
  depth: number,
  material: THREE.Material,
  x: number,
  z: number,
  y = 0,
) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  return mesh;
}

function addBox(
  parent: THREE.Object3D,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function createProceduralCity(scene: THREE.Scene, quality: GraphicsQuality): ProceduralCity {
  void quality;
  const group = new THREE.Group();
  group.name = "proceduralCity";
  scene.add(group);

  const colliders: BuildingCollider[] = [];
  const asphalt = createAsphaltTextures();
  const ground = plane(420, 320,
    new THREE.MeshStandardMaterial({ color: 0x52624c, roughness: 1 }), 0, 0, -0.12);
  group.add(ground);

  const asphaltMaterial = new THREE.MeshStandardMaterial({
    map: asphalt.map,
    bumpMap: asphalt.bump,
    bumpScale: 0.09,
    roughnessMap: asphalt.roughness,
    roughness: 0.82,
  });

  const trackShape = new THREE.Shape();
  trackShape.absellipse(0, 0, 138, 88, 0, Math.PI * 2, false, 0);
  const inner = new THREE.Path();
  inner.absellipse(0, 0, 92, 48, 0, Math.PI * 2, true, 0);
  trackShape.holes.push(inner);
  const track = new THREE.Mesh(new THREE.ShapeGeometry(trackShape, 96), asphaltMaterial);
  track.rotation.x = -Math.PI / 2;
  track.position.y = 0.025;
  track.receiveShadow = true;
  group.add(track);

  const grass = new THREE.Mesh(
    new THREE.CircleGeometry(92, 96),
    new THREE.MeshStandardMaterial({ color: 0x657b48, roughness: 0.94 }),
  );
  grass.scale.set(1, 48 / 92, 1);
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = 0.02;
  grass.receiveShadow = true;
  group.add(grass);

  const redCurb = new THREE.MeshStandardMaterial({ color: 0xc13b38, roughness: 0.78 });
  const whiteCurb = new THREE.MeshStandardMaterial({ color: 0xe3dfd1, roughness: 0.76 });
  for (let index = 0; index < 96; index += 1) {
    const angle = (index / 96) * Math.PI * 2;
    for (const [radiusX, radiusZ, width] of [[138, 88, 9.4], [92, 48, 6.2]] as const) {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.28, 0.75),
        index % 2 ? redCurb : whiteCurb,
      );
      curb.position.set(Math.cos(angle) * radiusX, 0.15, Math.sin(angle) * radiusZ);
      curb.rotation.y = -angle;
      curb.castShadow = true;
      curb.receiveShadow = true;
      group.add(curb);
    }
  }

  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xf1eee0 });
  for (let lane = 0; lane < 5; lane += 1) {
    const radiusX = 108 + lane * 5.2;
    const radiusZ = 57 + lane * 5.2;
    for (let index = 0; index < 180; index += 3) {
      const angle = (index / 180) * Math.PI * 2;
      const dash = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.018, 0.09), lineMaterial);
      dash.position.set(Math.cos(angle) * radiusX, 0.045, Math.sin(angle) * radiusZ);
      dash.rotation.y = -angle;
      group.add(dash);
    }
  }

  const startLine = new THREE.Group();
  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 2; column += 1) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.018, 2.1),
        new THREE.MeshStandardMaterial({ color: (row + column) % 2 ? 0xf1eee4 : 0x252927, roughness: 0.7 }),
      );
      tile.position.set((column - 0.5) * 2.1, 0.05, row * 2.1 - 7.35);
      startLine.add(tile);
    }
  }
  startLine.position.set(112, 0, 0);
  startLine.rotation.y = Math.PI / 2;
  group.add(startLine);

  for (let index = -5; index <= 5; index += 1) {
    addStreetLamp(group, index * 18, -112, index % 2 ? 1 : -1);
  }
  for (let index = -4; index <= 4; index += 1) {
    addStreetLamp(group, index * 22, 112, index % 2 ? -1 : 1);
  }

  [-1, 1].forEach((side) => {
    const standMaterial = new THREE.MeshStandardMaterial({
      color: side > 0 ? 0xd1b66d : 0x596a72,
      roughness: 0.72,
    });
    const stand = addBox(group, [58, 7, 14], [side * 150, 3.5, side * 3], standMaterial);
    stand.rotation.y = side > 0 ? Math.PI : 0;
    colliders.push({ x: side * 150, z: side * 3, halfX: 29, halfZ: 7 });
  });

  for (let index = 0; index < 18; index += 1) {
    const angle = (index / 18) * Math.PI * 2;
    addBarrier(group, Math.cos(angle) * 145, Math.sin(angle) * 96, angle);
  }

  const bounds = new THREE.Box3(
    new THREE.Vector3(-190, -0.2, -150),
    new THREE.Vector3(190, 40, 150),
  );
  return { group, colliders, bounds };
}
