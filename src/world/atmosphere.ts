import * as THREE from "three";
import type { GraphicsQuality } from "../game/types";

export function createAtmosphere(scene: THREE.Scene, quality: GraphicsQuality) {
  scene.background = new THREE.Color(0x86aabd);
  scene.fog = new THREE.FogExp2(0x86aabd, 0.00078);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1400, 32, 18),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x5486a1) },
        horizonColor: { value: new THREE.Color(0xe6c9a2) },
        bottomColor: { value: new THREE.Color(0x9fb6a8) },
        offset: { value: 12 },
        exponent: { value: 0.55 },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + vec3(0.0, offset, 0.0)).y;
          vec3 lower = mix(bottomColor, horizonColor, smoothstep(-0.15, 0.12, h));
          vec3 color = mix(lower, topColor, pow(max(h, 0.0), exponent));
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    }),
  );
  scene.add(sky);

  scene.add(new THREE.HemisphereLight(0xdceef1, 0x69745f, 1.45));
  const sun = new THREE.DirectionalLight(0xffefd2, 2.55);
  sun.position.set(-90, 120, 70);
  sun.castShadow = true;
  const shadowSize = quality === "low" ? 1024 : quality === "quality" ? 4096 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.camera.left = -150;
  sun.shadow.camera.right = 150;
  sun.shadow.camera.top = 150;
  sun.shadow.camera.bottom = -150;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 360;
  sun.shadow.bias = -0.00012;
  sun.shadow.normalBias = 0.018;
  scene.add(sun);
}
