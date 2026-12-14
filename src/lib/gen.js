import { parseHex } from "./color.js";

export function gradientCss(type, angle, from, to) {
  if (type === "radial") return `radial-gradient(circle, ${from}, ${to})`;
  if (type === "conic") return `conic-gradient(from ${angle}deg, ${from}, ${to}, ${from})`;
  return `linear-gradient(${angle}deg, ${from}, ${to})`;
}

export function shadowCss({ x, y, blur, spread, color, opacity, inset }) {
  const channels = parseHex(color).join(" ");
  return `${inset ? "inset " : ""}${x}px ${y}px ${blur}px ${spread}px rgb(${channels} / ${opacity}%)`;
}

export function parseTime(input) {
  const text = String(input).trim();
  const numeric = /^-?\d+(\.\d+)?$/.test(text);
  if (!numeric && !/^\d{4}-\d{2}-\d{2}/.test(text)) throw new Error("time");
  const value = Number(text);
  const date = new Date(numeric ? (Math.abs(value) < 1e11 ? value * 1000 : value) : text);
  if (Number.isNaN(date.getTime())) throw new Error("time");
  return date;
}

export const sets = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%&*?-_=+",
};

export function randomInt(max) {
  const limit = Math.floor(2 ** 32 / max) * max;
  const box = new Uint32Array(1);
  do crypto.getRandomValues(box);
  while (box[0] >= limit);
  return box[0] % max;
}

export function makePassword(length, names) {
  if (!Number.isInteger(length) || length < 8 || length > 128 || !names.length) throw new Error("password");
  const pools = names.map((name) => sets[name]);
  const all = pools.join("");
  const pick = (pool) => pool[randomInt(pool.length)];
  const chars = pools.map(pick);
  while (chars.length < length) chars.push(pick(all));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
