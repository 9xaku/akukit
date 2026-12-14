import { parseHex, toHex, rgbToHsl, rgbToOklch, contrast, scale, luminance } from "../lib/color.js";
import { fluidClamp } from "../lib/tools.js";
import { el, field, result, button, copy, store } from "../ui.js";

function renk(root, t) {
  const picker = el("input", { type: "color" });
  picker.dataset.derived = "true";
  const hex = el("input", { className: "code", value: store.get("color", "#3b2fd6") });
  const info = result();
  const swatches = el("div", { className: "swatches" });
  let variables = "";

  const update = () => {
    const rgb = parseHex(hex.value);
    swatches.replaceChildren();
    variables = "";
    if (!rgb) return info.fail(t.badColor);
    store.set("color", toHex(rgb));
    picker.value = toHex(rgb);
    const steps = Object.entries(scale(rgb));
    variables = steps.map(([step, value]) => `--color-${step}: ${value};`).join("\n");
    for (const [step, value] of steps) {
      const swatch = button("", () => copy(value, t));
      swatch.style.background = value;
      swatch.style.color = luminance(parseHex(value)) > 0.18 ? "#000" : "#fff";
      swatch.append(el("strong", { textContent: step }), el("span", { textContent: value }));
      swatches.append(swatch);
    }
    const [h, s, l] = rgbToHsl(rgb);
    const [L, C, H] = rgbToOklch(rgb);
    info.show(`rgb(${rgb.join(" ")})\nhsl(${h} ${s}% ${l}%)\noklch(${L}% ${C} ${H})`);
  };

  picker.oninput = () => {
    hex.value = picker.value;
    update();
  };
  hex.oninput = update;
  root.append(
    el("div", { className: "grid" }, field(t.color, picker), field("HEX", hex)),
    swatches,
    info.node,
    el("div", { className: "actions" }, button(t.copyCss, () => copy(variables, t), "primary")),
  );
  update();
}

function kontrast(root, t) {
  const front = el("input", { type: "color", value: "#171a2b" });
  const back = el("input", { type: "color", value: "#eef0f6" });
  const preview = el("p", { className: "preview", textContent: t.sample });
  const info = result();

  const update = () => {
    preview.style.color = front.value;
    preview.style.background = back.value;
    const ratio = contrast(parseHex(front.value), parseHex(back.value));
    const mark = (limit) => (ratio >= limit ? t.pass : t.fail);
    info.show(
      `${(Math.floor(ratio * 100) / 100).toFixed(2)} : 1\n${t.normal}  AA ${mark(4.5)}, AAA ${mark(7)}\n${t.large}  AA ${mark(3)}, AAA ${mark(4.5)}`,
    );
  };

  front.oninput = back.oninput = update;
  root.append(el("div", { className: "grid" }, field(t.text, front), field(t.background, back)), preview, info.node);
  update();
}

function clamp(root, t) {
  const inputs = { minSize: 16, maxSize: 24, minView: 360, maxView: 1280 };
  const info = result();
  let css = "";
  const grid = el("div", { className: "grid" });
  for (const [key, value] of Object.entries(inputs)) {
    inputs[key] = el("input", { type: "number", value, min: 0 });
    grid.append(field(t[key], inputs[key]));
  }
  const update = () => {
    try {
      const values = Object.values(inputs).map((i) => (i.value === "" ? NaN : Number(i.value)));
      if (values.some(Number.isNaN)) throw new Error("range");
      css = `font-size: ${fluidClamp(...values)};`;
      info.show(css);
    } catch {
      css = "";
      info.fail(t.badRange);
    }
  };
  grid.oninput = update;
  root.append(grid, el("div", { className: "actions" }, button(t.copy, () => copy(css, t), "primary")), info.node);
  update();
}

export const designTools = [
  { id: "renk", group: "design", render: renk, reset: () => store.set("color", "#3b2fd6") },
  { id: "kontrast", group: "design", render: kontrast },
  { id: "clamp", group: "design", render: clamp },
];
