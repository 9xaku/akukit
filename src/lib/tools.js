export function formatJson(text, indent = 2) {
  return JSON.stringify(JSON.parse(text), null, indent);
}

export function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
}

export function decodeBase64(text) {
  const base = text.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base.padEnd(Math.ceil(base.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function decodeJwt(token) {
  const parts = token.trim().replace(/^bearer\s+/i, "").split(".");
  if (parts.length !== 3) throw new Error("jwt");
  const read = (part) => JSON.parse(decodeBase64(part));
  return { header: read(parts[0]), payload: read(parts[1]) };
}

export function slugify(text) {
  const map = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" };
  return text
    .toLocaleLowerCase("tr")
    .replace(/[çğıöşü]/g, (c) => map[c])
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function textStats(text) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return {
    characters: [...text].length,
    words,
    lines: text ? text.split("\n").length : 0,
    minutes: Math.ceil(words / 200),
  };
}

export function pxToRem(px, base = 16) {
  return +(px / base).toFixed(4);
}

export function fluidClamp(minSize, maxSize, minView, maxView, base = 16) {
  if (minSize < 0 || minView < 0 || maxView <= minView || maxSize < minSize || base <= 0) throw new Error("range");
  const slope = (maxSize - minSize) / (maxView - minView);
  const start = minSize - slope * minView;
  return `clamp(${pxToRem(minSize, base)}rem, ${pxToRem(start, base)}rem + ${+(slope * 100).toFixed(4)}vw, ${pxToRem(maxSize, base)}rem)`;
}
