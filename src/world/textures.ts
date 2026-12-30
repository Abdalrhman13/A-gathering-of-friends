import * as THREE from "three";

function canvasTexture(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D, width: number, height: number) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("تعذر إنشاء قماش الخامات الواقعية.");
  draw(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function noise(context: CanvasRenderingContext2D, width: number, height: number, count: number, color: string) {
  context.fillStyle = color;
  for (let index = 0; index < count; index += 1) {
    const size = 1 + ((index * 17) % 4);
    context.fillRect(
      (index * 73) % width,
      (index * 131) % height,
      size,
      size,
    );
  }
}

export function createAsphaltTextures() {
  const map = canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#343937";
    context.fillRect(0, 0, width, height);
    noise(context, width, height, 4200, "rgba(191,196,190,0.12)");
    noise(context, width, height, 2200, "rgba(15,18,17,0.16)");
    for (let index = 0; index < 8; index += 1) {
      context.strokeStyle = "rgba(20,22,21,0.22)";
      context.lineWidth = 1 + (index % 3);
      context.beginPath();
      context.moveTo((index * 61) % width, 0);
      context.bezierCurveTo(
        (index * 61 + 22) % width,
        height * 0.33,
        (index * 61 + 95) % width,
        height * 0.66,
        (index * 61 + 48) % width,
        height,
      );
      context.stroke();
    }
  });
  map.repeat.set(4, 4);

  const roughness = canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#a0a0a0";
    context.fillRect(0, 0, width, height);
    noise(context, width, height, 3000, "#6e6e6e");
  });
  roughness.repeat.copy(map.repeat);

  const bump = canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#808080";
    context.fillRect(0, 0, width, height);
    noise(context, width, height, 4200, "#555555");
  });
  bump.repeat.copy(map.repeat);
  return { map, bump, roughness };
}

export function createSidewalkTextures() {
  const map = canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#b7b2a5";
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "#85857d";
    context.lineWidth = 4;
    for (let axis = 0; axis <= width; axis += 128) {
      context.beginPath();
      context.moveTo(axis, 0);
      context.lineTo(axis, height);
      context.stroke();
      context.beginPath();
      context.moveTo(0, axis);
      context.lineTo(width, axis);
      context.stroke();
    }
    noise(context, width, height, 1600, "rgba(80,78,72,0.12)");
  });
  map.repeat.set(3, 3);
  const bump = canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#858585";
    context.fillRect(0, 0, width, height);
    noise(context, width, height, 1000, "#5e5e5e");
  });
  bump.repeat.copy(map.repeat);
  return { map, bump };
}

export function createFacadeTextures() {
  const textures: THREE.CanvasTexture[] = [];

  textures.push(canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#d7d1c1";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#b2ae9f";
    for (let y = 0; y < height; y += 64) context.fillRect(0, y, width, 3);
    context.fillStyle = "#6e7c80";
    for (let y = 54; y < height; y += 128) {
      for (let x = 40; x < width; x += 128) context.fillRect(x, y, 78, 54);
    }
  }));

  textures.push(canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#9d5847";
    context.fillRect(0, 0, width, height);
    for (let y = 0; y < height; y += 32) {
      for (let x = (y / 32) % 2 ? 32 : 0; x < width; x += 64) {
        context.fillStyle = ((x + y) / 32) % 3 ? "#a96150" : "#914736";
        context.fillRect(x + 2, y + 2, 60, 28);
      }
    }
  }));

  textures.push(canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#7e9294";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#1f3033";
    for (let y = 36; y < height; y += 96) {
      for (let x = 24; x < width; x += 88) context.fillRect(x, y, 58, 48);
    }
    context.fillStyle = "rgba(220,238,232,0.18)";
    for (let x = 0; x < width; x += 88) context.fillRect(x, 0, 8, height);
  }));

  textures.push(canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#a7a99f";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#5d6867";
    for (let y = 28; y < height; y += 72) {
      for (let x = 28; x < width; x += 86) context.fillRect(x, y, 58, 42);
    }
  }));

  textures.push(canvasTexture(512, 512, (context, width, height) => {
    context.fillStyle = "#bc9c72";
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#6f7d76";
    context.fillRect(0, height - 130, width, 130);
    context.fillStyle = "#d5a84c";
    for (let x = 30; x < width; x += 130) context.fillRect(x, height - 105, 76, 62);
  }));

  textures.forEach((texture) => {
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
  });
  return textures;
}
