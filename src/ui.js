export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem("akukit:" + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("akukit:" + key, JSON.stringify(value));
    } catch {
      return false;
    }
    return true;
  },
};

let timer;

export function toast(message) {
  const box = document.querySelector("#toast");
  box.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => (box.textContent = ""), 1600);
}

export async function copy(text, t) {
  if (!text) return toast(t.nothing);
  try {
    await navigator.clipboard.writeText(text);
    toast(t.copied);
  } catch {
    toast(t.copyFail);
  }
}

export function field(label, control) {
  return el("label", { className: "field" }, el("span", { textContent: label }), control);
}

export function result() {
  const node = el("output");
  return {
    node,
    show(text) {
      node.textContent = text;
      node.classList.remove("error");
    },
    fail(text) {
      node.textContent = text;
      node.classList.add("error");
    },
  };
}

export function button(label, onclick, className = "") {
  return el("button", { type: "button", textContent: label, onclick, className });
}
