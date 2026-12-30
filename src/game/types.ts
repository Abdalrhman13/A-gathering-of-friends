export type GraphicsQuality = "low" | "medium" | "quality";
export type CameraMode = "chase" | "far" | "hood";
export type DriveAction = "forward" | "reverse" | "left" | "right" | "handbrake" | "horn";
export type DriveGear = "D" | "R" | "N";

export interface DriveInput {
  forward: boolean;
  reverse: boolean;
  left: boolean;
  right: boolean;
  handbrake: boolean;
  horn: boolean;
}

export interface TrafficBlip {
  x: number;
  z: number;
}

export interface CityMapFootprint {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
}

export interface CityMapData {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  buildings: CityMapFootprint[];
}

export interface DrivingTelemetry {
  speedKmh: number;
  gear: DriveGear;
  x: number;
  z: number;
  yaw: number;
  traffic: TrafficBlip[];
  raceState: "countdown" | "racing" | "finished";
  countdown: number;
  lap: number;
  totalLaps: number;
  lapTime: number;
  bestLap: number | null;
  position: number;
  raceTime: number;
}

export function createDriveInput(): DriveInput {
  return {
    forward: false,
    reverse: false,
    left: false,
    right: false,
    handbrake: false,
    horn: false,
  };
}
