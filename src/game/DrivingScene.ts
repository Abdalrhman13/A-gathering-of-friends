import * as THREE from "three";
import type { BuildingCollider } from "./CityMap";
import { createPlayerCar, type PlayerCar } from "./PlayerCar";
import type { TrafficVehicle } from "./Traffic";
import { createAtmosphere } from "../world/atmosphere";
import { createProceduralCity } from "../world/cityBuilder";
import type {
  CameraMode,
  CityMapData,
  DriveAction,
  DriveInput,
  DrivingTelemetry,
  GraphicsQuality,
} from "./types";

interface SceneCallbacks {
  onTelemetry: (telemetry: DrivingTelemetry) => void;
  onCameraChange: (mode: CameraMode) => void;
  onLoadingProgress: (progress: number | null) => void;
  onMapData: (mapData: CityMapData) => void;
  onReady: () => void;
  onError: (message: string) => void;
}

interface RaceOpponent {
  root: THREE.Group;
  progress: number;
  speed: number;
  lap: number;
}

const CAMERA_MODES: CameraMode[] = ["chase", "far", "hood"];
const COLLISION_RADIUS = 1.08;
const TRAFFIC_RADIUS = 1.12;

export class DrivingScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly car: PlayerCar;
  private readonly traffic: TrafficVehicle[] = [];
  private readonly colliders: BuildingCollider[] = [];
  private readonly mapBounds = new THREE.Box3();
  private readonly startPosition = new THREE.Vector3();
  private readonly velocity = new THREE.Vector3();
  private readonly cameraTarget = new THREE.Vector3();
  private readonly input: DriveInput;
  private readonly callbacks: SceneCallbacks;
  private cameraMode: CameraMode = "chase";
  private driving = false;
  private frameId = 0;
  private previousTime = 0;
  private telemetryElapsed = 0;
  private disposed = false;
  private headlightsOn = true;
  private brakeLightsActive = false;
  private reverseLightsActive = false;
  private audioContext: AudioContext | null = null;
  private hornGain: GainNode | null = null;
  private hornOscillators: OscillatorNode[] = [];
  private hornPlaying = false;
  private audioUnavailable = false;
  private readonly opponents: RaceOpponent[] = [];
  private raceCountdown = 3.9;
  private raceState: "countdown" | "racing" | "finished" = "countdown";
  private raceLap = 1;
  private readonly totalRaceLaps = 3;
  private raceLapTime = 0;
  private raceTime = 0;
  private bestLap: number | null = null;
  private previousFinishZ = 0;
  private readonly onKeyDown = (event: KeyboardEvent) => this.handleKeyDown(event);
  private readonly onKeyUp = (event: KeyboardEvent) => this.handleKeyUp(event);
  private readonly onWindowBlur = () => this.clearInput();
  private readonly onResize = () => this.resize();

  constructor(
    canvas: HTMLCanvasElement,
    quality: GraphicsQuality,
    input: DriveInput,
    callbacks: SceneCallbacks,
  ) {
    this.input = input;
    this.callbacks = callbacks;
    this.scene.background = new THREE.Color(0xa9c9ce);
    const fogNear = quality === "low" ? 180 : quality === "medium" ? 280 : 420;
    const fogFar = quality === "low" ? 650 : quality === "medium" ? 1150 : 1800;
    this.scene.fog = new THREE.Fog(0xa9c9ce, fogNear, fogFar);
    this.camera = new THREE.PerspectiveCamera(56, 1, 0.1, quality === "low" ? 900 : quality === "medium" ? 1800 : 3000);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: quality !== "low",
      powerPreference: "high-performance",
    });
    const pixelRatio = quality === "quality" ? 2 : quality === "medium" ? 1.5 : 1;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatio));
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    createAtmosphere(this.scene, quality);
    this.car = createPlayerCar(this.scene);
    this.car.root.visible = false;
    this.camera.position.set(0, 6.5, 26);
    this.cameraTarget.set(0, 1.2, 10);
    this.camera.lookAt(this.cameraTarget);

    window.addEventListener("resize", this.onResize);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onWindowBlur);

    this.buildProceduralCity(quality);
    this.frameId = window.requestAnimationFrame(this.animate);
  }

  setDriving(driving: boolean) {
    this.driving = driving;
    if (!driving) {
      this.clearInput();
      this.stopHorn();
      this.updateBrakeLights(false, false);
    } else if (this.raceState === "finished") {
      this.resetRace();
    }
  }

  setCameraMode(mode: CameraMode) {
    this.cameraMode = mode;
  }

  resetCar() {
    this.car.root.position.copy(this.startPosition);
    this.car.root.rotation.y = Math.PI / 2;
    this.velocity.set(0, 0, 0);
  }

  dispose() {
    this.disposed = true;
    this.stopHorn();
    window.cancelAnimationFrame(this.frameId);
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onWindowBlur);

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      geometries.add(object.geometry);
      if (Array.isArray(object.material)) object.material.forEach((material) => materials.add(material));
      else materials.add(object.material);
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    this.renderer.dispose();
    if (this.audioContext) {
      void this.audioContext.close().catch((error: unknown) => {
        console.error("تعذر إغلاق الصوت:", error);
      });
    }
  }

  private readonly animate = (time: number) => {
    if (this.disposed) return;
    const delta = this.previousTime ? Math.min((time - this.previousTime) / 1000, 0.05) : 0;
    this.previousTime = time;

    if (this.driving) {
      this.updateRace(delta);
      this.updateVehicle(delta);
    }
    this.updateCamera(delta);
    this.renderer.render(this.scene, this.camera);

    this.telemetryElapsed += delta;
    if (this.telemetryElapsed >= 0.1) {
      this.telemetryElapsed = 0;
      this.callbacks.onTelemetry({
        speedKmh: this.velocity.length() * 3.6,
        gear: this.getGear(),
        x: this.car.root.position.x,
        z: this.car.root.position.z,
        yaw: this.car.root.rotation.y,
        traffic: this.traffic.map(({ root }) => ({ x: root.position.x, z: root.position.z })),
        raceState: this.raceState,
        countdown: this.raceCountdown,
        lap: this.raceLap,
        totalLaps: this.totalRaceLaps,
        lapTime: this.raceLapTime,
        bestLap: this.bestLap,
        position: this.getRacePosition(),
        raceTime: this.raceTime,
      });
    }
    this.frameId = window.requestAnimationFrame(this.animate);
  };

  private buildProceduralCity(quality: GraphicsQuality) {
    this.callbacks.onLoadingProgress(8);
    const city = createProceduralCity(this.scene, quality);
    this.mapBounds.copy(city.bounds);
    this.colliders.push(...city.colliders);
    this.callbacks.onLoadingProgress(100);
    this.callbacks.onMapData({
      minX: this.mapBounds.min.x,
      maxX: this.mapBounds.max.x,
      minZ: this.mapBounds.min.z,
      maxZ: this.mapBounds.max.z,
      buildings: this.colliders,
    });

    this.startPosition.set(112, 0, 0);
    this.car.root.position.copy(this.startPosition);
    this.car.root.rotation.y = Math.PI / 2;
    this.car.root.visible = true;
    this.createRaceOpponents();
    this.camera.position.copy(this.startPosition).add(new THREE.Vector3(0, 6.5, -26));
    this.cameraTarget.copy(this.startPosition).add(new THREE.Vector3(0, 1.2, -10));
    this.camera.lookAt(this.cameraTarget);
    this.callbacks.onReady();
  }

  private resetRace() {
    this.resetCar();
    this.raceCountdown = 3.9;
    this.raceState = "countdown";
    this.raceLap = 1;
    this.raceLapTime = 0;
    this.raceTime = 0;
    this.bestLap = null;
    this.previousFinishZ = 0;
    this.opponents.forEach((opponent, index) => {
      opponent.progress = index * 0.018;
      opponent.lap = 0;
    });
  }

  private createRaceOpponents() {
    const colors = [0xd44a3d, 0xe4c45a, 0x5e8d99, 0x7b7fd1, 0x83a66a];
    for (let index = 0; index < 5; index += 1) {
      const root = new THREE.Group();
      const paint = new THREE.MeshPhysicalMaterial({
        color: colors[index],
        metalness: 0.45,
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      });
      const black = new THREE.MeshStandardMaterial({ color: 0x151918, roughness: 0.82 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.46, 3.7), paint);
      body.position.y = 0.58;
      body.castShadow = true;
      body.receiveShadow = true;
      root.add(body);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 1.55), black);
      cabin.position.set(0, 1.08, 0.12);
      cabin.castShadow = true;
      root.add(cabin);

      for (const side of [-1, 1]) {
        for (const axle of [-1.34, 1.34]) {
          const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.38, 0.38, 0.28, 16),
            new THREE.MeshStandardMaterial({ color: 0x171918, roughness: 0.94 }),
          );
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(side * 0.9, 0.38, axle);
          wheel.castShadow = true;
          root.add(wheel);
        }
      }

      const progress = (index + 1) * 0.018;
      const angle = -progress * Math.PI * 2;
      root.position.set(Math.cos(angle) * 112, 0, Math.sin(angle) * 62);
      root.rotation.y = 0;
      this.scene.add(root);
      this.opponents.push({
        root,
        progress,
        speed: 0.035 + index * 0.0018,
        lap: 0,
      });
    }
  }

  private updateRace(delta: number) {
    if (this.raceState === "countdown") {
      this.raceCountdown -= delta;
      if (this.raceCountdown <= 0) {
        this.raceCountdown = 0;
        this.raceState = "racing";
      }
      return;
    }
    if (this.raceState !== "racing") return;

    this.raceTime += delta;
    this.raceLapTime += delta;

    this.opponents.forEach((opponent) => {
      opponent.progress += opponent.speed * delta;
      while (opponent.progress >= 1) {
        opponent.progress -= 1;
        opponent.lap += 1;
      }
      const angle = -opponent.progress * Math.PI * 2;
      opponent.root.position.set(
        Math.cos(angle) * 112,
        0,
        Math.sin(angle) * 62,
      );
      opponent.root.rotation.y = angle - Math.PI / 2;
      opponent.root.children.forEach((child) => {
        if (child instanceof THREE.Mesh && child.geometry instanceof THREE.CylinderGeometry) {
          child.rotation.x -= opponent.speed * delta * 7;
        }
      });
    });

    const position = this.car.root.position;
    const crossedLine =
      this.previousFinishZ > 1 &&
      position.z <= 1 &&
      position.z >= -8 &&
      position.x > 106 &&
      position.x < 118;
    if (crossedLine) {
      if (this.raceLapTime > 8) {
        if (this.raceLap === 1 || this.raceLapTime < (this.bestLap ?? Number.POSITIVE_INFINITY)) {
          this.bestLap = this.raceLapTime;
        }
        if (this.raceLap >= this.totalRaceLaps) {
          this.raceState = "finished";
          this.raceLap = this.totalRaceLaps;
          this.clearInput();
        } else {
          this.raceLap += 1;
          this.raceLapTime = 0;
        }
      }
    }
    this.previousFinishZ = position.z;
  }

  private getRacePosition() {
    if (this.raceState === "finished") {
      return 1;
    }
    const playerAngle = Math.atan2(this.car.root.position.z / 62, this.car.root.position.x / 112);
    let playerProgress = ((-playerAngle / (Math.PI * 2)) % 1 + 1) % 1;
    const playerScore = (this.raceLap - 1) + playerProgress;
    let position = 1;
    this.opponents.forEach((opponent) => {
      const opponentScore = opponent.lap + opponent.progress;
      if (opponentScore > playerScore) position += 1;
    });
    return position;
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (!this.driving || this.isTypingTarget(event.target)) return;
    const action = this.actionForKey(event.code);
    if (action) {
      event.preventDefault();
      this.input[action] = true;
      return;
    }

    if (event.code === "KeyR" && !event.repeat) {
      this.resetCar();
      return;
    }
    if (event.code === "KeyC" && !event.repeat) {
      const index = CAMERA_MODES.indexOf(this.cameraMode);
      this.cameraMode = CAMERA_MODES[(index + 1) % CAMERA_MODES.length];
      this.callbacks.onCameraChange(this.cameraMode);
      return;
    }
    if (event.code === "KeyL" && !event.repeat) {
      this.headlightsOn = !this.headlightsOn;
      this.car.setHeadlights(this.headlightsOn);
    }
  }

  private handleKeyUp(event: KeyboardEvent) {
    const action = this.actionForKey(event.code);
    if (action) this.input[action] = false;
  }

  private actionForKey(code: string): DriveAction | null {
    switch (code) {
      case "ArrowUp":
      case "KeyW":
        return "forward";
      case "ArrowDown":
      case "KeyS":
        return "reverse";
      case "ArrowLeft":
      case "KeyA":
        return "left";
      case "ArrowRight":
      case "KeyD":
        return "right";
      case "Space":
        return "handbrake";
      case "KeyH":
        return "horn";
      default:
        return null;
    }
  }

  private isTypingTarget(target: EventTarget | null) {
    return target instanceof HTMLElement &&
      (target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));
  }

  private clearInput() {
    this.input.forward = false;
    this.input.reverse = false;
    this.input.left = false;
    this.input.right = false;
    this.input.handbrake = false;
    this.input.horn = false;
  }

  private updateVehicle(delta: number) {
    if (delta <= 0) return;
    this.syncHorn();
    const root = this.car.root;
    const forwardBeforeTurn = new THREE.Vector3(-Math.sin(root.rotation.y), 0, -Math.cos(root.rotation.y));
    const forwardSpeed = this.velocity.dot(forwardBeforeTurn);
    const steering = Number(this.input.right) - Number(this.input.left);
    const speedFactor = Math.min(Math.abs(forwardSpeed) / 8, 1);
    const travelDirection = forwardSpeed < -0.35 ? -1 : 1;
    const turnRate = this.input.handbrake ? 1.9 : 1.35;
    root.rotation.y -= steering * turnRate * (0.24 + speedFactor * 0.76) * travelDirection * delta;

    const forward = new THREE.Vector3(-Math.sin(root.rotation.y), 0, -Math.cos(root.rotation.y));
    let longitudinalSpeed = this.velocity.dot(forward);
    let braking = false;

    if (this.input.forward) {
      if (longitudinalSpeed < -0.5) braking = true;
      else this.velocity.addScaledVector(forward, 10.5 * delta);
    } else if (this.input.reverse) {
      if (longitudinalSpeed > 0.5) braking = true;
      else this.velocity.addScaledVector(forward, -7.5 * delta);
    }

    if (braking || (this.input.handbrake && this.velocity.length() > 0.1)) {
      const force = this.input.handbrake ? 11 : 18;
      const speed = this.velocity.length();
      if (speed <= force * delta) this.velocity.set(0, 0, 0);
      else this.velocity.setLength(speed - force * delta);
    }

    longitudinalSpeed = this.velocity.dot(forward);
    const maxSpeed = longitudinalSpeed < 0 ? 8.5 : 25;
    if (Math.abs(longitudinalSpeed) > maxSpeed) {
      this.velocity.addScaledVector(forward, Math.sign(longitudinalSpeed) * maxSpeed - longitudinalSpeed);
      longitudinalSpeed = Math.sign(longitudinalSpeed) * maxSpeed;
    }

    const lateral = this.velocity.clone().addScaledVector(forward, -longitudinalSpeed);
    lateral.multiplyScalar(Math.exp(-(this.input.handbrake ? 1.05 : 7.5) * delta));
    if (!this.input.forward && !this.input.reverse) longitudinalSpeed *= Math.exp(-0.52 * delta);
    if (this.input.handbrake) longitudinalSpeed *= Math.exp(-1.2 * delta);
    this.velocity.copy(forward.multiplyScalar(longitudinalSpeed).add(lateral));

    const previousPosition = root.position.clone();
    const nextPosition = previousPosition.clone().addScaledVector(this.velocity, delta);
    if (this.collides(nextPosition.x, nextPosition.z)) {
      this.velocity.multiplyScalar(-0.12);
      if (this.velocity.length() < 0.9) this.velocity.set(0, 0, 0);
    } else {
      root.position.x = nextPosition.x;
      root.position.z = nextPosition.z;
    }

    this.car.wheels.forEach((wheel) => {
      wheel.pivot.rotation.y = wheel.front ? steering * 0.42 : 0;
      wheel.spin.rotation.x -= longitudinalSpeed * delta / 0.38;
    });
    this.updateBrakeLights(
      this.input.reverse || this.input.handbrake || braking,
      this.input.reverse && longitudinalSpeed < -0.35,
    );
  }

  private updateBrakeLights(braking: boolean, reversing: boolean) {
    if (this.brakeLightsActive !== braking) {
      this.brakeLightsActive = braking;
      this.car.setBraking(braking);
    }
    if (this.reverseLightsActive !== reversing) {
      this.reverseLightsActive = reversing;
      this.car.setReverseLights(reversing);
    }
  }

  private collides(x: number, z: number) {
    const boundaryMargin = 15;
    if (
      this.mapBounds.isEmpty() ||
      x < this.mapBounds.min.x - boundaryMargin ||
      x > this.mapBounds.max.x + boundaryMargin ||
      z < this.mapBounds.min.z - boundaryMargin ||
      z > this.mapBounds.max.z + boundaryMargin
    ) {
      return true;
    }

    const hitsStatic = this.colliders.some((collider) => {
      const closestX = THREE.MathUtils.clamp(x, collider.x - collider.halfX, collider.x + collider.halfX);
      const closestZ = THREE.MathUtils.clamp(z, collider.z - collider.halfZ, collider.z + collider.halfZ);
      return (x - closestX) ** 2 + (z - closestZ) ** 2 < COLLISION_RADIUS ** 2;
    });
    if (hitsStatic) return true;

    return this.traffic.some((vehicle) =>
      Math.hypot(x - vehicle.root.position.x, z - vehicle.root.position.z) <
      COLLISION_RADIUS + TRAFFIC_RADIUS,
    );
  }

  private getGear(): "D" | "R" | "N" {
    const forward = new THREE.Vector3(
      -Math.sin(this.car.root.rotation.y),
      0,
      -Math.cos(this.car.root.rotation.y),
    );
    const speed = this.velocity.dot(forward);
    return speed > 0.4 ? "D" : speed < -0.4 ? "R" : "N";
  }

  private syncHorn() {
    if (this.input.horn && !this.hornPlaying) this.startHorn();
    else if (!this.input.horn && this.hornPlaying) this.stopHorn();
  }

  private startHorn() {
    if (this.audioUnavailable) return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
      this.audioUnavailable = true;
      console.error("لا يدعم هذا المتصفح Web Audio API لتشغيل البوق.");
      return;
    }

    try {
      this.audioContext ??= new AudioContextConstructor();
      if (this.audioContext.state === "suspended") {
        void this.audioContext.resume().catch((error: unknown) => {
          this.audioUnavailable = true;
          console.error("تعذر تفعيل صوت البوق:", error);
        });
      }
      const now = this.audioContext.currentTime;
      const filter = this.audioContext.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1050, now);
      const gain = this.audioContext.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.04);
      filter.connect(gain);
      gain.connect(this.audioContext.destination);

      this.hornOscillators = [370, 440].map((frequency) => {
        const oscillator = this.audioContext!.createOscillator();
        oscillator.type = "square";
        oscillator.frequency.setValueAtTime(frequency, now);
        oscillator.connect(filter);
        oscillator.start(now);
        return oscillator;
      });
      this.hornGain = gain;
      this.hornPlaying = true;
    } catch (error) {
      this.audioUnavailable = true;
      console.error("تعذر تشغيل صوت البوق:", error);
    }
  }

  private stopHorn() {
    if (!this.hornPlaying || !this.audioContext || !this.hornGain) return;
    const now = this.audioContext.currentTime;
    this.hornGain.gain.cancelScheduledValues(now);
    this.hornGain.gain.setTargetAtTime(0.0001, now, 0.025);
    this.hornOscillators.forEach((oscillator) => {
      oscillator.stop(now + 0.12);
      oscillator.onended = () => oscillator.disconnect();
    });
    const gain = this.hornGain;
    window.setTimeout(() => gain.disconnect(), 180);
    this.hornOscillators = [];
    this.hornGain = null;
    this.hornPlaying = false;
  }

  private updateCamera(delta: number) {
    const position = this.car.root.position;
    const yaw = this.car.root.rotation.y;
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    let desiredPosition: THREE.Vector3;
    let target: THREE.Vector3;
    let fieldOfView: number;

    if (this.cameraMode === "hood") {
      desiredPosition = position.clone().addScaledVector(forward, 0.55).add(new THREE.Vector3(0, 1.85, 0));
      target = position.clone().addScaledVector(forward, 15).add(new THREE.Vector3(0, 1.35, 0));
      fieldOfView = 72;
    } else {
      const distance = this.cameraMode === "far" ? 15 : 9.5;
      const height = this.cameraMode === "far" ? 8.5 : 5.2;
      desiredPosition = position.clone().addScaledVector(forward, -distance).add(new THREE.Vector3(0, height, 0));
      target = position.clone().addScaledVector(forward, 2.4).add(new THREE.Vector3(0, 1.1, 0));
      fieldOfView = 56;
    }

    const smoothing = 1 - Math.exp(-5.5 * Math.max(delta, 0.016));
    this.camera.position.lerp(desiredPosition, smoothing);
    this.cameraTarget.lerp(target, smoothing);
    this.camera.lookAt(this.cameraTarget);
    this.camera.fov += (fieldOfView - this.camera.fov) * smoothing;
    this.camera.updateProjectionMatrix();
  }

  private resize() {
    const canvas = this.renderer.domElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }
}
