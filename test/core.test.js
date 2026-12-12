import test from "node:test";
import assert from "node:assert/strict";
import { parseHex, toHex, rgbToHsl, rgbToOklch, contrast, scale } from "../src/lib/color.js";
import { formatJson, encodeBase64, decodeBase64, decodeJwt, slugify, textStats, fluidClamp } from "../src/lib/tools.js";

test("hex parsing accepts short and long forms", () => {
  assert.deepEqual(parseHex("#fff"), [255, 255, 255]);
  assert.deepEqual(parseHex("3056d3"), [48, 86, 211]);
  assert.equal(parseHex("#12"), null);
  assert.equal(toHex([48, 86, 211]), "#3056d3");
});

test("color conversions", () => {
  assert.deepEqual(rgbToHsl([255, 0, 0]), [0, 100, 50]);
  assert.deepEqual(rgbToOklch([255, 255, 255]).slice(0, 2), [100, 0]);
  assert.equal(Math.round(contrast([0, 0, 0], [255, 255, 255])), 21);
  assert.equal(scale([48, 86, 211])[500], "#3056d3");
});

test("json and base64 keep unicode intact", () => {
  assert.equal(formatJson('{"a":1}'), '{\n  "a": 1\n}');
  assert.equal(decodeBase64(encodeBase64("şğİ 🎧")), "şğİ 🎧");
  assert.throws(() => formatJson("{a}"));
});

test("jwt decoding", () => {
  const part = (value) => encodeBase64(JSON.stringify(value)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  const token = `${part({ alg: "HS256" })}.${part({ name: "aku" })}.x`;
  assert.equal(decodeJwt(token).payload.name, "aku");
  assert.throws(() => decodeJwt("abc"));
});

test("slug handles turkish letters", () => {
  assert.equal(slugify("Iğdır'da Çok Şık Öğün!"), "igdir-da-cok-sik-ogun");
});

test("text stats and clamp", () => {
  assert.deepEqual(textStats("bir iki\nüç"), { characters: 10, words: 3, lines: 2, minutes: 1 });
  assert.equal(fluidClamp(16, 24, 320, 1280), "clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem)");
  assert.throws(() => fluidClamp(16, 24, 500, 500));
});
