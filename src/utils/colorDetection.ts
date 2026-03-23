// Canvas-based dominant color detection (replaces OpenCV)
export async function detectDominantColor(imageFile: File): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    img.onload = () => {
const size = 100;
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(img, 0, 0, size, size);

  const imageData = ctx.getImageData(0, 0, size, size).data;

  let rSum = 0, gSum = 0, bSum = 0;
  let count = 0;

  for (let i = 0; i < imageData.length; i += 4) {
    const r = imageData[i];
    const g = imageData[i + 1];
    const b = imageData[i + 2];
    const alpha = imageData[i + 3];
    if (alpha < 128) continue; // skip transparent
    const hsl = rgbToHsl(r, g, b);
    const [h, s, l] = hsl;
    if (s < 10 && (l < 12 || l > 88)) continue; // skip desaturated backgrounds
    rSum += r;
    gSum += g;
    bSum += b;
    count++;
  }

  let dominant = 'Gray';
  if (count > 0) {
    const avgR = Math.round(rSum / count);
    const avgG = Math.round(gSum / count);
    const avgB = Math.round(bSum / count);
    dominant = rgbToColorName(avgR, avgG, avgB);
  }
      URL.revokeObjectURL(img.src);
      resolve(dominant);
    };

    img.src = URL.createObjectURL(imageFile);
  });
}

function rgbToColorName(r: number, g: number, b: number): string {
  const hsl = rgbToHsl(r, g, b);
  const [h, s, l] = hsl;

  if (l < 12) return 'Black';
  if (l > 88 && s < 10) return 'White';
  if (s < 12) return 'Gray';
  if (h < 22 && l < 40) return 'Brown';
  if (h < 25 && l < 30) return 'Navy';

  if (h < 15 || h >= 348) return 'Red';
  if (h < 22) return 'Maroon';
  if (h < 32) return 'Brown';
  if (h < 48) return 'Orange';
  if (h < 65) return 'Gold';
  if (h < 85) return 'Yellow';
  if (h < 145) return 'Lime';
  if (h < 165) return 'Green';
  if (h < 185) return 'Teal';
  if (h < 225) return 'Cyan';
  if (h < 245) return 'Skyblue';
  if (h < 265) return 'Blue';
  if (h < 295) return 'Purple';
  return 'Pink';
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  }

  return [0, 0, Math.round(l * 100)];
}
