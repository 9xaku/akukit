export function parseHex(input) {
  const raw = String(input).trim().replace(/^#/, "");
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw)) return null;
  const full = raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

export function toHex(rgb) {
  return "#" + rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
}

export function rgbToHsl([r, g, b]) {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  if (d) {
    if (max === x) h = ((y - z) / d + 6) % 6;
    else if (max === y) h = (z - x) / d + 2;
    else h = (x - y) / d + 4;
  }
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
}

const linear = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function rgbToOklch(rgb) {
  const [r, g, b] = rgb.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(a, bb);
  const H = C < 0.0001 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  return [+(L * 100).toFixed(1), +C.toFixed(3), +H.toFixed(1)];
}

export function luminance(rgb) {
  const [r, g, b] = rgb.map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function scale(rgb) {
  const mix = (target, amount) => toHex(rgb.map((v) => v + (target - v) * amount));
  return {
    50: mix(255, 0.92),
    100: mix(255, 0.82),
    200: mix(255, 0.64),
    300: mix(255, 0.46),
    400: mix(255, 0.24),
    500: toHex(rgb),
    600: mix(0, 0.16),
    700: mix(0, 0.32),
    800: mix(0, 0.48),
    900: mix(0, 0.64),
  };
}
