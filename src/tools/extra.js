import { gradientCss, shadowCss, parseTime, makePassword, sets } from "../lib/gen.js";
import { el, field, result, button, copy } from "../ui.js";

const actions = (...children) => el("div", { className: "actions" }, ...children);
const range = (min, max, value) => el("input", { type: "range", min, max, value });
const color = (value) => el("input", { type: "color", value });
const check = (label, checked) => {
  const box = el("input", { type: "checkbox", checked });
  return { box, node: el("label", { className: "check" }, box, el("span", { textContent: label })) };
};

function gradyan(root, t) {
  const type = el("select");
  for (const value of ["linear", "radial", "conic"]) type.append(el("option", { value, textContent: t[value] }));
  const angle = range(0, 360, 135);
  const from = color("#3b2fd6");
  const to = color("#4fe3ff");
  const preview = el("div", { className: "stage" });
  const info = result();
  let css = "";
  const grid = el("div", { className: "grid" }, field(t.type, type), field(t.angle, angle), field(t.from, from), field(t.to, to));
  const update = () => {
    const value = gradientCss(type.value, angle.value, from.value, to.value);
    preview.style.background = value;
    css = `background: ${value};`;
    info.show(css);
  };
  grid.oninput = update;
  root.append(grid, preview, info.node, actions(button(t.copy, () => copy(css, t), "primary")));
  update();
}

function golge(root, t) {
  const inputs = {
    x: range(-50, 50, 0),
    y: range(-50, 50, 12),
    blur: range(0, 100, 32),
    spread: range(-30, 30, -4),
    opacity: range(0, 100, 30),
    color: color("#171a2b"),
  };
  const inset = check(t.inset, false);
  const card = el("div", { className: "card" });
  const info = result();
  let css = "";
  const grid = el("div", { className: "grid" });
  for (const [name, input] of Object.entries(inputs)) grid.append(field(name === "color" ? t.color : t[name], input));
  const form = el("div", {}, grid, inset.node);
  const update = () => {
    const values = Object.fromEntries(Object.entries(inputs).map(([name, input]) => [name, input.value]));
    const value = shadowCss({ ...values, inset: inset.box.checked });
    card.style.boxShadow = value;
    css = `box-shadow: ${value};`;
    info.show(css);
  };
  form.oninput = update;
  root.append(form, el("div", { className: "stage light" }, card), info.node, actions(button(t.copy, () => copy(css, t), "primary")));
  update();
}

function regex(root, t) {
  const pattern = el("input", { className: "code", value: "(\\w+)@(\\w+)\\.com", spellcheck: false });
  const flags = el("input", { className: "code", value: "gi", maxLength: 6 });
  const text = el("textarea", { value: "aku@example.com\nmerhaba dünya\ntest@site.com", spellcheck: false });
  const marked = el("div", { className: "marked" });
  const info = result();
  let worker;
  let timer;

  const stop = () => {
    worker?.terminate();
    clearTimeout(timer);
  };

  const paint = (matches) => {
    const source = text.value;
    let end = 0;
    marked.replaceChildren();
    for (const match of matches) {
      marked.append(source.slice(end, match.index), el("mark", { textContent: match.value }));
      end = match.index + match.value.length;
    }
    marked.append(source.slice(end));
  };

  const update = () => {
    stop();
    paint([]);
    if (!pattern.value) return info.show("");
    worker = new Worker(new URL("../regex.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      stop();
      if (data.error) return info.fail(`${t.badRegex}: ${data.error}`);
      paint(data.matches);
      const lines = data.matches.map((m, i) => `${i + 1}. ${m.value}  @${m.index}${m.groups.length ? `  [${m.groups.join(", ")}]` : ""}`);
      info.show(lines.length ? [t.matchCount(lines.length), ...lines].join("\n") : t.noMatch);
    };
    timer = setTimeout(() => {
      stop();
      info.fail(t.slow);
    }, 2000);
    worker.postMessage({ pattern: pattern.value, flags: flags.value, text: text.value });
  };

  const form = el("div", { className: "grid" }, field(t.pattern, pattern), field(t.flags, flags), field(t.testText, text), field(t.output, info.node));
  form.oninput = update;
  root.append(form, marked);
  update();
}

function zaman(root, t) {
  const input = el("input", { className: "code", value: String(Math.floor(Date.now() / 1000)) });
  const info = result();
  let last = "";
  const update = () => {
    try {
      const date = parseTime(input.value);
      last = `${t.seconds}: ${Math.floor(date.getTime() / 1000)}\n${t.millis}: ${date.getTime()}\nISO: ${date.toISOString()}\n${t.local}: ${date.toLocaleString()}`;
      info.show(last);
    } catch {
      last = "";
      info.fail(t.badTime);
    }
  };
  const now = () => {
    input.value = String(Math.floor(Date.now() / 1000));
    update();
  };
  input.oninput = update;
  root.append(field(t.time, input), actions(button(t.now, now, "primary"), button(t.copy, () => copy(last, t))), info.node);
  update();
}

function uretici(root, t) {
  const length = el("input", { type: "number", min: 8, max: 128, value: 20 });
  const boxes = Object.keys(sets).map((name) => [name, check(t[name], true)]);
  const info = result();
  let last = "";
  const password = () => {
    try {
      const names = boxes.filter(([, item]) => item.box.checked).map(([name]) => name);
      last = makePassword(Number(length.value), names);
      info.show(last);
    } catch {
      last = "";
      info.fail(t.badPassword);
    }
  };
  const uuid = () => {
    last = crypto.randomUUID();
    info.show(last);
  };
  root.append(
    field(t.length, length),
    el("div", { className: "checks" }, ...boxes.map(([, item]) => item.node)),
    actions(button(t.password, password, "primary"), button(t.uuid, uuid, "primary"), button(t.copy, () => copy(last, t))),
    info.node,
  );
}

export const extraTools = [
  { id: "gradyan", group: "design", render: gradyan },
  { id: "golge", group: "design", render: golge },
  { id: "regex", group: "data", render: regex },
  { id: "zaman", group: "data", render: zaman },
  { id: "uretici", group: "data", render: uretici },
];
