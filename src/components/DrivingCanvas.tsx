import { useEffect, useRef } from "react";
import { DrivingScene } from "../game/DrivingScene";
import type { CameraMode, CityMapData, DriveInput, DrivingTelemetry, GraphicsQuality } from "../game/types";

interface DrivingCanvasProps {
  quality: GraphicsQuality;
  driving: boolean;
  input: DriveInput;
  cameraMode: CameraMode;
  onTelemetry: (telemetry: DrivingTelemetry) => void;
  onCameraChange: (mode: CameraMode) => void;
  onLoadingProgress: (progress: number | null) => void;
  onMapData: (mapData: CityMapData) => void;
  onReady: () => void;
  onError: (message: string) => void;
}

export default function DrivingCanvas({
  quality,
  driving,
  input,
  cameraMode,
  onTelemetry,
  onCameraChange,
  onLoadingProgress,
  onMapData,
  onReady,
  onError,
}: DrivingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<DrivingScene | null>(null);
  const cameraRef = useRef(cameraMode);
  const drivingRef = useRef(driving);
  const telemetryRef = useRef(onTelemetry);
  const cameraChangeRef = useRef(onCameraChange);
  const loadingProgressRef = useRef(onLoadingProgress);
  const mapDataRef = useRef(onMapData);
  const readyRef = useRef(onReady);
  const errorRef = useRef(onError);
  const inputRef = useRef(input);

  useEffect(() => {
    cameraRef.current = cameraMode;
    sceneRef.current?.setCameraMode(cameraMode);
  }, [cameraMode]);

  useEffect(() => {
    drivingRef.current = driving;
    sceneRef.current?.setDriving(driving);
  }, [driving]);

  useEffect(() => {
    telemetryRef.current = onTelemetry;
    cameraChangeRef.current = onCameraChange;
    loadingProgressRef.current = onLoadingProgress;
    mapDataRef.current = onMapData;
    readyRef.current = onReady;
    errorRef.current = onError;
    inputRef.current = input;
  }, [onTelemetry, onCameraChange, onError, input]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let game: DrivingScene;
    try {
      game = new DrivingScene(canvas, quality, inputRef.current, {
        onTelemetry: (telemetry) => telemetryRef.current(telemetry),
        onCameraChange: (mode) => cameraChangeRef.current(mode),
        onLoadingProgress: (progress) => loadingProgressRef.current(progress),
        onMapData: (mapData) => mapDataRef.current(mapData),
        onReady: () => readyRef.current(),
        onError: (message) => errorRef.current(message),
      });
    } catch (error) {
      errorRef.current(error instanceof Error ? error.message : String(error));
      return;
    }

    sceneRef.current = game;
    game.setCameraMode(cameraRef.current);
    game.setDriving(drivingRef.current);

    return () => {
      sceneRef.current = null;
      game.dispose();
    };
  }, [quality]);

  return <canvas ref={canvasRef} className="scene-canvas" aria-label="مشهد قيادة ثلاثي الأبعاد" />;
}
