import { strings } from "./lib/i18n.js";
import { designTools } from "./tools/design.js";
import { textTools } from "./tools/text.js";
import { extraTools } from "./tools/extra.js";
import { slugify } from "./lib/tools.js";
import { el, store, button } from "./ui.js";
import { reveal, fade } from "./transition.js";

const tools = [...designTools, ...textTools, ...extraTools];
const drafts = new Map();
const $ = (selector) => document.querySelector(selector);
const menu = $("#menu");
const view = $("#view");
const palette = $("#palette");
const query = $("#query");
const results = $("#results");

let lang = store.get("lang", "tr") === "en" ? "en" : "tr";
const preferred = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
const savedTheme = store.get("theme", preferred);
let theme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferred;
const savedFavorites = store.get("favorites", []);
let favorites = Array.isArray(savedFavorites) ? savedFavorites.filter((id) => tools.some((tool) => tool.id === id)) : [];
let shown;
let matches = [];
let selected = 0;

const t = () => strings[lang];
const current = () => tools.find((tool) => location.hash === "#/" + tool.id) ?? tools[0];
const setMenu = (open) => {
  document.body.classList.toggle("menu-open", open);
  $("#menuToggle").setAttribute("aria-expanded", String(open));
};

function item(tool) {
  const link = el("a", { href: "#/" + tool.id, textContent: t()[tool.id] });
  if (tool === current()) link.setAttribute("aria-current", "page");
  const on = favorites.includes(tool.id);
  const star = button(on ? "★" : "☆", () => toggleFavorite(tool.id), "star");
  star.dataset.id = tool.id;
  star.setAttribute("aria-pressed", String(on));
  star.setAttribute("aria-label", `${t().star}: ${t()[tool.id]}`);
  return el("li", {}, link, star);
}

function renderMenu() {
  const groups = [
    ["favorites", tools.filter((tool) => favorites.includes(tool.id))],
    ...["design", "data", "writing"].map((group) => [group, tools.filter((tool) => tool.group === group)]),
  ];
  menu.replaceChildren(
    ...groups
      .filter(([, list]) => list.length)
      .flatMap(([name, list]) => [el("h2", { textContent: t()[name] }), el("ul", {}, ...list.map(item))]),
  );
}

function toggleFavorite(id) {
  favorites = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
  store.set("favorites", favorites);
  renderMenu();
  menu.querySelector(`.star[data-id="${id}"]`)?.focus();
}

const fields = () => [...view.querySelectorAll("input, textarea, select")];

function saveDraft() {
  if (!shown) return;
  drafts.set(shown, fields().map((node) => (node.type === "checkbox" ? node.checked : node.value)));
}

function restoreDraft(id) {
  const values = drafts.get(id);
  if (!values) return;
  const nodes = fields();
  nodes.forEach((node, index) => {
    if (node.type === "checkbox") node.checked = values[index];
    else node.value = values[index];
  });
  for (const node of nodes) {
    if (!node.dataset.derived) node.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

function resetView() {
  drafts.delete(shown);
  current().reset?.();
  shown = undefined;
  renderView();
}

function renderView() {
  const tool = current();
  shown = tool.id;
  view.replaceChildren(
    el(
      "header",
      { className: "heading" },
      el("h1", { textContent: t()[tool.id] }),
      button(t().reset, resetView, "reset"),
    ),
    el("p", { className: "lead", textContent: t()[tool.id + "Lead"] }),
  );
  tool.render(view, t());
  restoreDraft(tool.id);
  document.title = `${t()[tool.id]} · AkuKit`;
}

function render() {
  document.documentElement.lang = lang;
  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t()[node.dataset.t];
  paintTheme();
  $("#lang").textContent = t().other;
  query.placeholder = t().search;
  query.setAttribute("aria-label", t().search);
  renderMenu();
  renderView();
}

function search() {
  const needle = slugify(query.value);
  matches = tools.filter((tool) => slugify(`${strings.tr[tool.id]} ${strings.en[tool.id]} ${tool.id}`).includes(needle));
  selected = Math.max(0, Math.min(selected, matches.length - 1));
  const rows = matches.map((tool, index) => {
    const row = el("li", { textContent: t()[tool.id], role: "option", onclick: () => open(tool) });
    row.setAttribute("aria-selected", String(index === selected));
    return row;
  });
  results.replaceChildren(...(rows.length ? rows : [el("li", { textContent: t().none })]));
  results.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
}

function open(tool) {
  palette.close();
  location.hash = "#/" + tool.id;
}

function openPalette() {
  if (palette.open) return palette.close();
  query.value = "";
  selected = 0;
  search();
  palette.showModal();
}

query.oninput = () => {
  selected = 0;
  search();
};

query.onkeydown = (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (step && matches.length) {
    event.preventDefault();
    selected = (selected + step + matches.length) % matches.length;
    search();
  }
  if (event.key === "Enter" && matches[selected]) {
    event.preventDefault();
    open(matches[selected]);
  }
};

addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openPalette();
  }
});

menu.onclick = (event) => event.target.closest("a") && setMenu(false);

addEventListener("keydown", (event) => event.key === "Escape" && setMenu(false));

addEventListener("hashchange", () => {
  setMenu(false);
  saveDraft();
  renderMenu();
  renderView();
  view.focus();
});

palette.onclick = (event) => event.target === palette && palette.close();
$("#openPalette").onclick = openPalette;
$("#menuToggle").onclick = () => setMenu(!document.body.classList.contains("menu-open"));
function translate() {
  saveDraft();
  lang = lang === "tr" ? "en" : "tr";
  store.set("lang", lang);
  render();
}

function paintTheme() {
  document.documentElement.dataset.theme = theme;
  $("#theme").textContent = theme === "dark" ? t().light : t().dark;
}

$("#theme").onclick = (event) =>
  reveal(event.currentTarget, () => {
    theme = theme === "dark" ? "light" : "dark";
    store.set("theme", theme);
    paintTheme();
  });
$("#lang").onclick = () => fade(translate);

render();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
