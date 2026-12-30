import * as THREE from "three";
import type { GraphicsQuality } from "./types";

export interface BuildingCollider {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
}

const ROAD_AXES = [-96, -64, -32, 0, 32, 64, 96];
const BLOCK_CENTERS = [-80, -48, -16, 16, 48, 80];

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function plane(width: number, depth: number, material: THREE.Material, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, y, z);
  mesh.receiveShadow = true;
  return mesh;
}

function instancedPlanes(
  group: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  positions: THREE.Vector3[],
) {
  if (!positions.length) return;
  const instances = new THREE.InstancedMesh(geometry, material, positions.length);
  const orientation = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  positions.forEach((position, index) => {
    instances.setMatrixAt(index, new THREE.Matrix4().compose(position, orientation, new THREE.Vector3(1, 1, 1)));
  });
  instances.instanceMatrix.needsUpdate = true;
  instances.receiveShadow = true;
  group.add(instances);
}

function addTree(
  group: THREE.Group,
  x: number,
  z: number,
  scale: number,
  materials: THREE.Material[],
  colliders: BuildingCollider[],
) {
  colliders.push({ x, z, halfX: 1.15 * scale, halfZ: 1.15 * scale });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.2, 7), materials[0]);
  trunk.position.set(x, 1.1 * scale, z);
  trunk.scale.setScalar(scale);
  trunk.castShadow = true;
  group.add(trunk);

  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.5, 7), materials[1]);
  crown.position.set(x, 2.65 * scale, z);
  crown.scale.setScalar(scale);
  crown.castShadow = true;
  group.add(crown);

  const crownTop = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.85, 7), materials[2]);
  crownTop.position.set(x, 3.45 * scale, z);
  crownTop.scale.setScalar(scale);
  crownTop.castShadow = true;
  group.add(crownTop);
}

function addStreetLamp(group: THREE.Group, x: number, z: number, materials: THREE.Material[]) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5.7, 7), materials[0]);
  pole.position.set(x, 2.85, z);
  pole.castShadow = true;
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.12), materials[0]);
  arm.position.set(x - 0.5, 5.6, z);
  group.add(arm);

  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.38), materials[1]);
  lamp.position.set(x - 1.03, 5.48, z);
  group.add(lamp);
}

function addTrafficSignal(group: THREE.Group, x: number, z: number, materials: THREE.Material[]) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.1, 6), materials[0]);
  pole.position.set(x, 2.05, z);
  group.add(pole);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.38), materials[1]);
  head.position.set(x, 4.25, z);
  group.add(head);

  [3.9, 4.25, 4.6].forEach((y, index) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), materials[index + 2]);
    bulb.position.set(x, y, z - 0.2);
    group.add(bulb);
  });
}

function addBench(group: THREE.Group, x: number, z: number, materials: THREE.Material[]) {
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.13, 0.55), materials[0]);
  seat.position.set(x, 0.75, z);
  group.add(seat);
  [-0.78, 0.78].forEach((offset) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.75, 0.12), materials[1]);
    leg.position.set(x + offset, 0.38, z);
    group.add(leg);
  });
}

export function createCityMap(scene: THREE.Scene, quality: GraphicsQuality): BuildingCollider[] {
  const city = new THREE.Group();
  scene.add(city);

  const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x92a184, roughness: 1 });
  const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x414849, roughness: 0.96 });
  const sidewalkMaterial = new THREE.MeshStandardMaterial({ color: 0xc8c3b5, roughness: 1 });
  const sandMaterial = new THREE.MeshStandardMaterial({ color: 0xd4bd91, roughness: 1 });
  const waterMaterial = new THREE.MeshStandardMaterial({ color: 0x4e95a1, roughness: 0.38, metalness: 0.08 });
  const waveMaterial = new THREE.MeshBasicMaterial({ color: 0x9bc6c6, transparent: true, opacity: 0.42 });
  const yellowPaint = new THREE.MeshBasicMaterial({ color: 0xe4bd62 });
  const whitePaint = new THREE.MeshBasicMaterial({ color: 0xe7e5d9 });
  const treeMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x77634a, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x59745a, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x78886a, roughness: 1 }),
  ];
  const benchMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x8f6846, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: 0x494c44, roughness: 0.8 }),
  ];
  const colliders: BuildingCollider[] = [];

  city.add(plane(300, 300, groundMaterial, -0.15, -40));
  city.add(plane(300, 100, waterMaterial, -0.12, 158));
  city.add(plane(230, 13, sandMaterial, -0.025, 104));

  for (let index = 0; index < 8; index += 1) {
    const wave = new THREE.Mesh(new THREE.PlaneGeometry(270, 0.16), waveMaterial);
    wave.rotation.x = -Math.PI / 2;
    wave.position.set(0, -0.055, 118 + index * 10);
    city.add(wave);
  }

  for (const axis of ROAD_AXES) {
    city.add(plane(230, 10, roadMaterial, 0.015, axis));
    const verticalRoad = new THREE.Mesh(new THREE.PlaneGeometry(10, 230), roadMaterial);
    verticalRoad.rotation.x = -Math.PI / 2;
    verticalRoad.position.set(axis, 0.016, 0);
    verticalRoad.receiveShadow = true;
    city.add(verticalRoad);
  }

  const horizontalDashes: THREE.Vector3[] = [];
  const verticalDashes: THREE.Vector3[] = [];
  for (const axis of ROAD_AXES) {
    for (let position = -110; position <= 110; position += 13) {
      horizontalDashes.push(new THREE.Vector3(position, 0.04, axis));
      verticalDashes.push(new THREE.Vector3(axis, 0.041, position));
    }
    for (const offset of [-4.35, 4.35]) {
      const horizontal = new THREE.Mesh(new THREE.PlaneGeometry(230, 0.13), whitePaint);
      horizontal.rotation.x = -Math.PI / 2;
      horizontal.position.set(0, 0.041, axis + offset);
      city.add(horizontal);

      const vertical = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 230), whitePaint);
      vertical.rotation.x = -Math.PI / 2;
      vertical.position.set(axis + offset, 0.042, 0);
      city.add(vertical);
    }
  }
  instancedPlanes(city, new THREE.PlaneGeometry(4.2, 0.17), yellowPaint, horizontalDashes);
  instancedPlanes(city, new THREE.PlaneGeometry(0.17, 4.2), yellowPaint, verticalDashes);

  const sidewalkInstances = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(22, 22),
    sidewalkMaterial,
    BLOCK_CENTERS.length ** 2,
  );
  let sidewalkIndex = 0;
  for (const x of BLOCK_CENTERS) {
    for (const z of BLOCK_CENTERS) {
      const matrix = new THREE.Matrix4().compose(
        new THREE.Vector3(x, 0.075, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)),
        new THREE.Vector3(1, 1, 1),
      );
      sidewalkInstances.setMatrixAt(sidewalkIndex, matrix);
      sidewalkIndex += 1;
    }
  }
  sidewalkInstances.instanceMatrix.needsUpdate = true;
  sidewalkInstances.receiveShadow = true;
  city.add(sidewalkInstances);

  const buildingColors = [0xe6d6bd, 0xd4c3a8, 0xb5c1b8, 0xdba783, 0xb4c7c7, 0xdbc68f];
  const buildingMaterials = buildingColors.map((color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.92 }),
  );
  const windows: THREE.Matrix4[] = [];
  const random = seededRandom(46182);

  BLOCK_CENTERS.forEach((blockX, column) => {
    BLOCK_CENTERS.forEach((blockZ, row) => {
      if (blockZ === 80) return;
      if ((column * 5 + row * 3) % 11 === 0) {
        addTree(city, blockX, blockZ, 0.95, treeMaterials, colliders);
        return;
      }

      const width = 8.5 + random() * 5.8;
      const depth = 8.5 + random() * 5.8;
      const height = 9 + random() * (quality === "low" ? 12 : 19);
      const x = blockX + (random() - 0.5) * 3.2;
      const z = blockZ + (random() - 0.5) * 3.2;
      const material = buildingMaterials[Math.floor(random() * buildingMaterials.length)];
      const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      building.position.set(x, 0.13 + height / 2, z);
      building.castShadow = true;
      building.receiveShadow = true;
      city.add(building);
      colliders.push({ x, z, halfX: width / 2 + 0.15, halfZ: depth / 2 + 0.15 });

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.2, 0.22, depth + 0.2),
        new THREE.MeshStandardMaterial({ color: 0x8d897b, roughness: 0.9 }),
      );
      roof.position.set(x, 0.13 + height + 0.1, z);
      roof.castShadow = true;
      city.add(roof);

      const floors = Math.floor((height - 3.5) / 3.4);
      const columns = Math.max(2, Math.floor(width / 3.2));
      const rows = Math.max(2, Math.floor(depth / 3.2));
      for (let floor = 0; floor < floors; floor += 1) {
        const y = 2.1 + floor * 3.4;
        for (let col = 0; col < columns; col += 1) {
          const offset = (col - (columns - 1) / 2) * Math.min(3.05, (width - 2) / columns);
          const alongZ = (col - (columns - 1) / 2) * Math.min(3.05, (depth - 2) / columns);
          addWindow(windows, new THREE.Vector3(x + offset, y, z - depth / 2 - 0.035), 0);
          addWindow(windows, new THREE.Vector3(x + offset, y, z + depth / 2 + 0.035), Math.PI);
          if (col < rows) {
            addWindow(windows, new THREE.Vector3(x + width / 2 + 0.035, y, z + alongZ), Math.PI / 2);
            addWindow(windows, new THREE.Vector3(x - width / 2 - 0.035, y, z + alongZ), -Math.PI / 2);
          }
        }
      }

      const door = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 2.1, 0.09),
        new THREE.MeshStandardMaterial({ color: 0x5a594c, roughness: 0.9 }),
      );
      door.position.set(x, 1.18, z - depth / 2 - 0.06);
      city.add(door);

      if (random() > 0.56) addTree(city, blockX - 8.2, blockZ + 8.2, 0.78, treeMaterials, colliders);
    });
  });

  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x688d8b,
    roughness: 0.3,
    metalness: 0.08,
    emissive: 0x172b2b,
  });
  const windowInstances = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.08, 1.22, 0.055),
    windowMaterial,
    windows.length,
  );
  windows.forEach((matrix, index) => windowInstances.setMatrixAt(index, matrix));
  windowInstances.instanceMatrix.needsUpdate = true;
  city.add(windowInstances);

  for (let index = 0; index < 14; index += 1) {
    const x = -99 + index * 15.2;
    addTree(city, x, 90.5, 0.88 + (index % 3) * 0.08, treeMaterials, colliders);
  }
  [-55, -15, 25, 65].forEach((x) => addBench(city, x, 82, benchMaterials));

  const lampMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x4b514a, roughness: 0.78, metalness: 0.25 }),
    new THREE.MeshStandardMaterial({ color: 0xf0d18d, emissive: 0x5a4324, roughness: 0.4 }),
  ];
  const lampAxes = quality === "low" ? [-64, 0, 64] : [-80, -32, 32, 80];
  lampAxes.forEach((axis) => {
    addStreetLamp(city, axis, -90, lampMaterials);
    addStreetLamp(city, axis + 7, 62, lampMaterials);
    addStreetLamp(city, -90, axis, lampMaterials);
    addStreetLamp(city, 90, axis + 7, lampMaterials);
  });

  const signalMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x4b514a, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x303633, roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: 0xc75442, emissive: 0x6a1d14 }),
    new THREE.MeshStandardMaterial({ color: 0xd5a34e, emissive: 0x5c401b }),
    new THREE.MeshStandardMaterial({ color: 0x6e9a68, emissive: 0x1d3f22 }),
  ];
  addTrafficSignal(city, 6.3, -6.3, signalMaterials);
  addTrafficSignal(city, -6.3, 6.3, signalMaterials);

  const roundaboutCurb = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 2.55, 40),
    new THREE.MeshStandardMaterial({ color: 0xd4cdbd, roughness: 1 }),
  );
  roundaboutCurb.rotation.x = -Math.PI / 2;
  roundaboutCurb.position.y = 0.12;
  city.add(roundaboutCurb);
  const roundaboutGarden = new THREE.Mesh(
    new THREE.CircleGeometry(2.13, 40),
    new THREE.MeshStandardMaterial({ color: 0x71856a, roughness: 1 }),
  );
  roundaboutGarden.rotation.x = -Math.PI / 2;
  roundaboutGarden.position.y = 0.13;
  city.add(roundaboutGarden);
  addTree(city, 0, 0, 0.72, treeMaterials, colliders);

  const mountainMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x65776c, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x78877a, roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: 0x879486, roughness: 1 }),
  ];
  const mountainRandom = seededRandom(9124);
  for (let index = 0; index < 13; index += 1) {
    const side = index % 3;
    const x = side === 0 ? -145 + index * 22 : side === 1 ? 145 - index * 20 : -125 + index * 21;
    const z = side === 2 ? -142 - mountainRandom() * 16 : -128 - mountainRandom() * 26;
    const radius = 18 + mountainRandom() * 17;
    const height = 27 + mountainRandom() * 39;
    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 5),
      mountainMaterials[index % mountainMaterials.length],
    );
    mountain.position.set(x, height / 2 - 1, z);
    mountain.rotation.y = mountainRandom() * Math.PI;
    mountain.receiveShadow = true;
    city.add(mountain);
  }

  return colliders;
}

function addWindow(windows: THREE.Matrix4[], position: THREE.Vector3, rotationY: number) {
  const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rotationY, 0));
  windows.push(new THREE.Matrix4().compose(position, rotation, new THREE.Vector3(1, 1, 1)));
}
