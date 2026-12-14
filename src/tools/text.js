import { formatJson, encodeBase64, decodeBase64, decodeJwt, slugify, textStats } from "../lib/tools.js";
import { el, field, result, button, copy } from "../ui.js";

function transformer(root, t, { actions, live, sample = "" }) {
  const input = el("textarea", { value: sample, spellcheck: false });
  const info = result();
  let last = "";

  const run = (action) => {
    if (!input.value.trim()) {
      last = "";
      return info.show("");
    }
    try {
      last = action.run(input.value);
      info.show(last);
    } catch (error) {
      last = "";
      info.fail(action.error(error));
    }
  };

  const mode = el("input", { type: "hidden" });
  mode.oninput = () => mode.value && run(actions[Number(mode.value)]);

  const bar = el("div", { className: "actions" });
  for (const [index, action] of actions.entries()) {
    const start = () => {
      mode.value = String(index);
      run(action);
    };
    bar.append(button(t[action.label], start, "primary"));
  }
  bar.append(button(t.copy, () => copy(last, t)));
  input.oninput = (event) => {
    if (live) return run(actions[0]);
    if (!event.isTrusted) return;
    mode.value = "";
    last = "";
    info.show("");
  };
  if (live) bar.replaceChildren(button(t.copy, () => copy(last, t), "primary"));
  root.append(el("div", { className: "grid" }, field(t.input, input), field(t.output, info.node)), mode, bar);
  if (live) run(actions[0]);
}

const json = (root, t) => {
  const error = (e) => `${t.badJson}: ${e.message}`;
  transformer(root, t, {
    sample: '{"name":"AkuKit","tools":8}',
    actions: [
      { label: "format", run: (v) => formatJson(v), error },
      { label: "minify", run: (v) => formatJson(v, 0), error },
    ],
  });
};

const base64 = (root, t) => {
  const error = () => t.badBase64;
  transformer(root, t, {
    actions: [
      { label: "encode", run: encodeBase64, error },
      { label: "decode", run: decodeBase64, error },
    ],
  });
};

function describeJwt(token, t) {
  const body = JSON.stringify(token, null, 2);
  const { exp } = token.payload ?? {};
  if (!Number.isFinite(exp)) return body;
  const state = exp * 1000 > Date.now() ? t.valid : t.expired;
  return `${state}: ${new Date(exp * 1000).toLocaleString()}\n\n${body}`;
}

const jwt = (root, t) =>
  transformer(root, t, {
    live: true,
    actions: [{ run: (v) => describeJwt(decodeJwt(v), t), error: () => t.badJwt }],
  });

const slug = (root, t) =>
  transformer(root, t, {
    live: true,
    sample: "Şık bir başlık: İlk projem!",
    actions: [{ run: slugify }],
  });

const sayac = (root, t) =>
  transformer(root, t, {
    live: true,
    actions: [{ run: (v) => t.stats(textStats(v)) }],
  });

export const textTools = [
  { id: "json", group: "data", render: json },
  { id: "base64", group: "data", render: base64 },
  { id: "jwt", group: "data", render: jwt },
  { id: "slug", group: "writing", render: slug },
  { id: "sayac", group: "writing", render: sayac },
];
