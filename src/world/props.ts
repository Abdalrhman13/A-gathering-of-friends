import * as THREE from "three";

export function addStreetLamp(
  parent: THREE.Object3D,
  x: number,
  z: number,
  side: 1 | -1 = 1,
) {
  const metal = new THREE.MeshStandardMaterial({ color: 0x313936, metalness: 0.72, roughness: 0.38 });
  const glass = new THREE.MeshStandardMaterial({
    color: 0xffe7ad,
    emissive: 0xffc86b,
    emissiveIntensity: 1.15,
    roughness: 0.18,
  });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.8, 10), metal);
  pole.position.set(x, 2.9, z);
  pole.castShadow = true;
  pole.receiveShadow = true;
  parent.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.09), metal);
  arm.position.set(x - side * 0.44, 5.74, z);
  arm.castShadow = true;
  parent.add(arm);

  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.32), glass);
  lamp.position.set(x - side * 0.92, 5.68, z);
  lamp.castShadow = true;
  parent.add(lamp);
}

export function addTree(parent: THREE.Object3D, x: number, z: number, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.34, 2.8, 9),
    new THREE.MeshStandardMaterial({ color: 0x6c5140, roughness: 0.95 }),
  );
  trunk.position.set(x, 1.4 * scale, z);
  trunk.scale.setScalar(scale);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  parent.add(trunk);

  const leaves = [
    [0, 3.15, 0, 1.58, 0x5e7952],
    [-0.78, 3.42, 0.18, 1.15, 0x6f8458],
    [0.72, 3.5, -0.12, 1.22, 0x536e48],
    [0.05, 4.1, 0.1, 1.18, 0x71865a],
  ] as const;
  leaves.forEach(([offsetX, y, offsetZ, radius, color]) => {
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(radius, 1),
      new THREE.MeshStandardMaterial({ color, roughness: 0.88 }),
    );
    crown.position.set(x + offsetX * scale, y * scale, z + offsetZ * scale);
    crown.scale.set(1.05, 0.82, 1);
    crown.castShadow = true;
    crown.receiveShadow = true;
    parent.add(crown);
  });
}

export function addTrafficSignal(parent: THREE.Object3D, x: number, z: number) {
  const metal = new THREE.MeshStandardMaterial({ color: 0x3d4643, metalness: 0.5, roughness: 0.55 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.8, 8), metal);
  pole.position.set(x, 2.4, z);
  pole.castShadow = true;
  parent.add(pole);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.1, 0.38), metal);
  head.position.set(x, 4.45, z);
  head.castShadow = true;
  parent.add(head);

  [
    [0xb22d27, 4.78],
    [0xf1b544, 4.45],
    [0x6da05e, 4.12],
  ].forEach(([color, y]) => {
    const bulb = new THREE.Mesh(
      new THREE.CircleGeometry(0.115, 12),
      new THREE.MeshStandardMaterial({
        color: color as number,
        emissive: color as number,
        emissiveIntensity: 0.25,
        roughness: 0.35,
      }),
    );
    bulb.position.set(x, y as number, z - 0.21);
    parent.add(bulb);
  });
}

export function addBarrier(parent: THREE.Object3D, x: number, z: number, rotation = 0) {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x8f9a96, metalness: 0.58, roughness: 0.48 });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.12), metal);
  rail.position.y = 0.75;
  rail.castShadow = true;
  rail.receiveShadow = true;
  group.add(rail);
  [-1.35, 1.35].forEach((offset) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.78, 8), metal);
    post.position.set(offset, 0.39, 0);
    post.castShadow = true;
    group.add(post);
  });
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  parent.add(group);
}
