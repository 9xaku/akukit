import { strings } from "./lib/i18n.js";
import { designTools } from "./tools/design.js";
import { textTools } from "./tools/text.js";
import { el, store, button } from "./ui.js";
import { reveal } from "./transition.js";

const tools = [...designTools, ...textTools];
const $ = (selector) => document.querySelector(selector);
const menu = $("#menu");
const view = $("#view");
const palette = $("#palette");
const query = $("#query");
const results = $("#results");

let lang = store.get("lang", "tr") === "en" ? "en" : "tr";
let theme = store.get("theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
let favorites = store.get("favorites", []);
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

function renderView() {
  const tool = current();
  view.replaceChildren(
    el("h1", { textContent: t()[tool.id] }),
    el("p", { className: "lead", textContent: t()[tool.id + "Lead"] }),
  );
  tool.render(view, t());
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
  const needle = query.value.toLocaleLowerCase(lang).trim();
  matches = tools.filter((tool) => `${t()[tool.id]} ${tool.id}`.toLocaleLowerCase(lang).includes(needle));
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

addEventListener("hashchange", () => {
  setMenu(false);
  renderMenu();
  renderView();
  view.focus();
});

palette.onclick = (event) => event.target === palette && palette.close();
$("#openPalette").onclick = openPalette;
$("#menuToggle").onclick = () => setMenu(!document.body.classList.contains("menu-open"));
function translate() {
  const fields = () => [...view.querySelectorAll("input, textarea")];
  const values = fields().map((node) => node.value);
  lang = lang === "tr" ? "en" : "tr";
  store.set("lang", lang);
  render();
  const restored = fields();
  restored.forEach((node, index) => (node.value = values[index]));
  restored.forEach((node) => node.dispatchEvent(new Event("input", { bubbles: true })));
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
$("#lang").onclick = (event) => reveal(event.currentTarget, translate);

render();
