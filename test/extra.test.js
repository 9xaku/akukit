import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { gradientCss, shadowCss, parseTime, makePassword, randomInt, sets } from "../src/lib/gen.js";
import { findMatches } from "../src/lib/regex.js";
import { decodeBase64, decodeJwt, fluidClamp } from "../src/lib/tools.js";
import { strings } from "../src/lib/i18n.js";

test("gradient and shadow css", () => {
  assert.equal(gradientCss("linear", 90, "#000000", "#ffffff"), "linear-gradient(90deg, #000000, #ffffff)");
  assert.match(gradientCss("conic", 10, "#000000", "#ffffff"), /^conic-gradient\(from 10deg/);
  assert.equal(
    shadowCss({ x: 0, y: 4, blur: 8, spread: 0, color: "#000000", opacity: 25, inset: true }),
    "inset 0px 4px 8px 0px rgb(0 0 0 / 25%)",
  );
});

test("time accepts seconds, milliseconds and iso dates", () => {
  assert.equal(parseTime("0").toISOString(), "1970-01-01T00:00:00.000Z");
  assert.equal(parseTime("1700000000").getTime(), parseTime("1700000000000").getTime());
  assert.equal(parseTime("2026-12-14T00:00:00Z").getUTCDate(), 14);
  for (const bad of ["", "yarın", "5 elma", "2026-99-99"]) assert.throws(() => parseTime(bad));
});

test("passwords respect length and chosen sets", () => {
  for (let i = 0; i < 200; i++) {
    const value = makePassword(8, Object.keys(sets));
    assert.equal(value.length, 8);
    for (const pool of Object.values(sets)) assert.ok([...value].some((c) => pool.includes(c)));
  }
  assert.match(makePassword(128, ["digits"]), /^\d{128}$/);
  assert.throws(() => makePassword(7, ["lower"]));
  assert.throws(() => makePassword(20, []));
  for (let i = 0; i < 100; i++) assert.ok(randomInt(3) < 3);
});

test("regex matches, groups, empty matches and limit", () => {
  assert.deepEqual(findMatches("(a)b", "", "ab ab"), [
    { index: 0, value: "ab", groups: ["a"] },
    { index: 3, value: "ab", groups: ["a"] },
  ]);
  assert.equal(findMatches("x*", "u", "😀a").length, 3);
  assert.equal(findMatches(".", "g", "a".repeat(900)).length, 500);
  assert.throws(() => findMatches("(", "g", ""));
});

test("url safe base64, bearer tokens and negative sizes", () => {
  assert.equal(decodeBase64("xZ_En8Sw"), "şğİ");
  assert.equal(decodeJwt("Bearer e30.eyJhIjoxfQ.x").payload.a, 1);
  assert.throws(() => fluidClamp(-1, 10, 320, 1280));
});

test("both languages define the same keys", () => {
  assert.deepEqual(Object.keys(strings.tr).sort(), Object.keys(strings.en).sort());
});

test("offline cache lists every source file", () => {
  const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const files = readdirSync(new URL("../src", import.meta.url), { recursive: true }).filter((f) => f.endsWith(".js"));
  for (const file of files) assert.ok(worker.includes(`"src/${file.replaceAll("\\", "/")}"`), file);
});
