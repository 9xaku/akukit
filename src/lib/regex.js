export function findMatches(pattern, flags, text, limit = 500) {
  const regex = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
  const found = [];
  for (const match of text.matchAll(regex)) {
    found.push({ index: match.index, value: match[0], groups: match.slice(1) });
    if (found.length >= limit) break;
  }
  return found;
}
