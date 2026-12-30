import * as THREE from "three";

export interface PlayerWheel {
  pivot: THREE.Group;
  spin: THREE.Group;
  front: boolean;
}

export interface PlayerCar {
  root: THREE.Group;
  wheels: PlayerWheel[];
  setHeadlights: (enabled: boolean) => void;
  setBraking: (enabled: boolean) => void;
  setReverseLights: (enabled: boolean) => void;
}

function box(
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

function strip(
  parent: THREE.Object3D,
  start: [number, number, number],
  end: [number, number, number],
  radius: number,
  material: THREE.Material,
) {
  const startVector = new THREE.Vector3(...start);
  const endVector = new THREE.Vector3(...end);
  const direction = endVector.clone().sub(startVector);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, direction.length(), 8),
    material,
  );
  mesh.position.copy(startVector).add(endVector).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

export function createPlayerCar(scene: THREE.Scene): PlayerCar {
  const root = new THREE.Group();
  root.name = "FordMustangGT";

  const paint = new THREE.MeshPhysicalMaterial({
    color: 0x174a66,
    metalness: 0.42,
    roughness: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.055,
  });
  const carbon = new THREE.MeshStandardMaterial({ color: 0x161919, roughness: 0.46, metalness: 0.32 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0d1011, roughness: 0.72 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xc7cfd0, roughness: 0.16, metalness: 0.92 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x081418,
    roughness: 0.04,
    metalness: 0.78,
    transparent: true,
    opacity: 0.88,
  });
  const tire = new THREE.MeshStandardMaterial({ color: 0x171918, roughness: 0.92 });
  const rim = new THREE.MeshStandardMaterial({ color: 0xb5bbbc, roughness: 0.25, metalness: 0.82 });
  const rimDark = new THREE.MeshStandardMaterial({ color: 0x303536, roughness: 0.32, metalness: 0.78 });
  const lamp = new THREE.MeshStandardMaterial({
    color: 0xeaf3f4,
    emissive: 0xc9eaff,
    emissiveIntensity: 0.8,
    roughness: 0.12,
  });
  const brake = new THREE.MeshStandardMaterial({
    color: 0xa81218,
    emissive: 0xff1728,
    emissiveIntensity: 0.12,
    roughness: 0.28,
  });
  const reverse = new THREE.MeshStandardMaterial({
    color: 0xe4e2d7,
    emissive: 0xfff1d5,
    emissiveIntensity: 0.08,
    roughness: 0.22,
  });
  const plate = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.5 });
  const blueOval = new THREE.MeshStandardMaterial({ color: 0x173a68, roughness: 0.42, metalness: 0.32 });

  box(root, [2.05, 0.48, 4.32], [0, 0.62, 0], paint);
  box(root, [2.12, 0.15, 0.72], [0, 0.9, -1.91], paint);
  box(root, [1.95, 0.16, 0.66], [0, 0.88, 1.82], paint);
  box(root, [1.7, 0.62, 1.72], [0, 1.18, 0.22], paint);
  box(root, [1.58, 0.51, 1.5], [0, 1.56, 0.15], glass);

  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(1.86, 0.08, 1.62),
    paint,
  );
  hood.position.set(0, 1.03, -1.18);
  hood.rotation.x = -0.09;
  hood.castShadow = true;
  root.add(hood);

  box(root, [1.98, 0.08, 0.18], [0, 1.08, -1.7], carbon);
  box(root, [2.18, 0.13, 0.32], [0, 0.34, -2.12], carbon);
  box(root, [2.16, 0.11, 0.28], [0, 0.36, 2.13], carbon);
  box(root, [2.05, 0.06, 0.18], [0, 0.22, -2.22], black);
  box(root, [2.08, 0.06, 0.18], [0, 0.22, 2.22], black);

  const splitter = box(root, [2.28, 0.08, 0.38], [0, 0.12, -2.32], carbon);
  splitter.castShadow = true;
  box(root, [2.02, 0.07, 0.34], [0, 0.15, 2.28], carbon);

  for (const side of [-1, 1]) {
    box(root, [0.72, 0.16, 0.08], [side * 0.66, 0.72, -2.18], lamp);
    box(root, [0.18, 0.12, 0.06], [side * 0.96, 0.7, -2.17], lamp);
    box(root, [0.52, 0.46, 0.055], [side * 0.72, 0.77, 2.17], brake);
    box(root, [0.16, 0.12, 0.035], [side * 0.96, 0.77, 2.205], reverse);
    box(root, [0.035, 0.42, 3.18], [side * 1.02, 0.68, 0.02], carbon);
    box(root, [0.055, 0.08, 0.38], [side * 1.12, 1.05, -0.55], black);
    box(root, [0.24, 0.12, 0.35], [side * 1.12, 1.1, -0.55], carbon);

    for (const z of [-1.36, 1.34]) {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.055, 8, 32, Math.PI),
        paint,
      );
      arch.position.set(side * 1.01, 0.43, z);
      arch.rotation.y = Math.PI / 2;
      arch.rotation.z = Math.PI;
      arch.castShadow = true;
      root.add(arch);
    }

    strip(root, [side * 0.98, 0.88, -0.78], [side * 0.98, 1.42, -0.32], 0.026, black);
    strip(root, [side * 0.98, 0.88, 0.42], [side * 0.98, 1.42, 0.72], 0.026, black);
  }

  box(root, [1.12, 0.15, 0.026], [0, 0.62, -2.2], black);
  for (let index = -5; index <= 5; index += 1) {
    box(root, [0.035, 0.22, 0.018], [index * 0.092, 0.62, -2.225], chrome);
  }

  const fordOval = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.018, 24),
    blueOval,
  );
  fordOval.rotation.x = Math.PI / 2;
  fordOval.position.set(0, 0.78, -2.235);
  root.add(fordOval);
  box(root, [0.34, 0.018, 0.022], [0, 0.78, -2.249], chrome);

  box(root, [0.58, 0.14, 0.025], [0, 0.54, -2.33], plate);
  box(root, [0.58, 0.14, 0.025], [0, 0.54, 2.31], plate);

  const spoiler = box(root, [1.76, 0.09, 0.28], [0, 1.18, 2.02], carbon);
  spoiler.rotation.x = -0.08;
  for (const side of [-1, 1]) {
    box(root, [0.09, 0.34, 0.12], [side * 0.72, 1.02, 1.97], carbon);
  }

  const wheels: PlayerWheel[] = [];
  for (const side of [-1, 1]) {
    for (const front of [true, false]) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.94, 0.4, front ? -1.34 : 1.34);
      root.add(pivot);

      const spin = new THREE.Group();
      pivot.add(spin);

      const tireMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 24), tire);
      tireMesh.rotation.z = Math.PI / 2;
      tireMesh.castShadow = true;
      tireMesh.receiveShadow = true;
      spin.add(tireMesh);

      const rimMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.31, 24), rim);
      rimMesh.rotation.z = Math.PI / 2;
      rimMesh.position.x = side * 0.03;
      rimMesh.castShadow = true;
      spin.add(rimMesh);

      for (let spoke = 0; spoke < 10; spoke += 1) {
        const angle = (spoke / 10) * Math.PI * 2;
        const spokeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.19, 0.075), rimDark);
        spokeMesh.position.set(side * 0.19, Math.cos(angle) * 0.1, Math.sin(angle) * 0.1);
        spokeMesh.rotation.x = angle;
        spokeMesh.castShadow = true;
        spin.add(spokeMesh);
      }

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.055, 16), chrome);
      hub.rotation.z = Math.PI / 2;
      hub.position.x = side * 0.22;
      hub.castShadow = true;
      spin.add(hub);

      wheels.push({ pivot, spin, front });
    }
  }

  const headlights: THREE.SpotLight[] = [];
  for (const side of [-1, 1]) {
    const headlight = new THREE.SpotLight(0xdaf3ff, 10, 42, Math.PI / 7, 0.5, 1.3);
    headlight.position.set(side * 0.68, 0.75, -2.02);
    headlight.target.position.set(side * 0.68, 0.28, -18);
    root.add(headlight, headlight.target);
    headlights.push(headlight);
  }

  scene.add(root);
  return {
    root,
    wheels,
    setHeadlights: (enabled) => {
      lamp.emissiveIntensity = enabled ? 1.1 : 0.02;
      headlights.forEach((headlight) => {
        headlight.visible = enabled;
      });
    },
    setBraking: (enabled) => {
      brake.emissiveIntensity = enabled ? 2.6 : 0.12;
    },
    setReverseLights: (enabled) => {
      reverse.emissiveIntensity = enabled ? 1.8 : 0.08;
    },
  };
}
