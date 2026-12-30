import * as THREE from "three";

export interface TrafficWaypoint {
  x: number;
  z: number;
}

export interface TrafficVehicle {
  root: THREE.Group;
  route: TrafficWaypoint[];
  waypoint: number;
  speed: number;
  cruiseSpeed: number;
  wheels: THREE.Mesh[];
}

function rectangleRoute(min: number, max: number): TrafficWaypoint[] {
  return [
    { x: min - 2, z: max - 2 },
    { x: min - 2, z: min + 2 },
    { x: max - 2, z: min + 2 },
    { x: max + 2, z: min + 2 },
    { x: max + 2, z: max - 2 },
    { x: min + 2, z: max - 2 },
  ];
}

function directionYaw(dx: number, dz: number) {
  return Math.atan2(-dx, -dz);
}

export function createTraffic(scene: THREE.Scene): TrafficVehicle[] {
  const routes = [
    { waypoints: rectangleRoute(-96, 96), segments: [0, 1, 3, 4], count: 4 },
    { waypoints: rectangleRoute(-64, 64), segments: [0, 2, 4], count: 3 },
    { waypoints: rectangleRoute(-32, 32), segments: [0, 2, 4], count: 3 },
  ];
  const colors = [0x6c8792, 0xd1b47e, 0x788a6b, 0x718078, 0xb5a28a, 0x627e80, 0xc28a65, 0x90959a, 0x8d7967, 0xa8b8a4];
  const bodyGeometry = new THREE.BoxGeometry(1.72, 0.6, 3.5);
  const cabinGeometry = new THREE.BoxGeometry(1.42, 0.49, 1.62);
  const wheelGeometry = new THREE.CylinderGeometry(0.34, 0.34, 0.25, 12);
  const glass = new THREE.MeshStandardMaterial({
    color: 0x9ab1ad,
    roughness: 0.25,
    metalness: 0.06,
    transparent: true,
    opacity: 0.8,
  });
  const tire = new THREE.MeshStandardMaterial({ color: 0x202321, roughness: 0.9 });
  const headlight = new THREE.MeshStandardMaterial({ color: 0xf0d697, emissive: 0x725d30 });
  const taillight = new THREE.MeshStandardMaterial({ color: 0xc34c3b, emissive: 0x41140f });
  const vehicles: TrafficVehicle[] = [];
  let vehicleIndex = 0;

  routes.forEach(({ waypoints, segments, count }, routeIndex) => {
    for (let index = 0; index < count; index += 1) {
      const segment = segments[index];
      const start = waypoints[segment];
      const nextWaypointIndex = (segment + 1) % waypoints.length;
      const end = waypoints[nextWaypointIndex];
      const fraction = (index + 1) / (count + 1);
      const x = THREE.MathUtils.lerp(start.x, end.x, fraction);
      const z = THREE.MathUtils.lerp(start.z, end.z, fraction);
      const yaw = directionYaw(end.x - start.x, end.z - start.z);
      const bodyMaterial = new THREE.MeshStandardMaterial({
        color: colors[vehicleIndex % colors.length],
        roughness: 0.45,
        metalness: 0.12,
      });
      const trim = new THREE.MeshStandardMaterial({ color: 0x303633, roughness: 0.72 });
      const root = new THREE.Group();
      root.position.set(x, 0, z);
      root.rotation.y = yaw;

      const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
      body.position.y = 0.66;
      body.castShadow = true;
      body.receiveShadow = true;
      root.add(body);

      const cabin = new THREE.Mesh(cabinGeometry, glass);
      cabin.position.set(0, 1.16, 0.1);
      cabin.castShadow = true;
      root.add(cabin);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.11, 1.45), bodyMaterial);
      roof.position.set(0, 1.43, 0.08);
      root.add(roof);

      const lamps: [number, THREE.Material][] = [
        [-0.58, headlight],
        [0.58, headlight],
      ];
      lamps.forEach(([side, material]) => {
        const light = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.07), material);
        light.position.set(side, 0.78, -1.78);
        root.add(light);
      });
      [-0.59, 0.59].forEach((side) => {
        const light = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.07), taillight);
        light.position.set(side, 0.78, 1.78);
        root.add(light);
      });

      const wheels: THREE.Mesh[] = [];
      for (const side of [-1, 1]) {
        for (const axle of [-1, 1]) {
          const wheel = new THREE.Mesh(wheelGeometry, tire);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(side * 0.88, 0.36, axle * 1.15);
          wheel.castShadow = true;
          root.add(wheel);
          wheels.push(wheel);
        }
      }

      for (const side of [-1, 1]) {
        const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.12, 0.12), trim);
        bumper.position.set(0, 0.42, side * 1.77);
        root.add(bumper);
      }

      scene.add(root);
      vehicles.push({
        root,
        route: waypoints,
        waypoint: nextWaypointIndex,
        speed: 0,
        cruiseSpeed: 5.2 + routeIndex * 0.35 + (vehicleIndex % 3) * 0.28,
        wheels,
      });
      vehicleIndex += 1;
    }
  });

  return vehicles;
}
