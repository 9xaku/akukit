import { findMatches } from "./lib/regex.js";

onmessage = ({ data }) => {
  try {
    postMessage({ matches: findMatches(data.pattern, data.flags, data.text) });
  } catch (error) {
    postMessage({ error: error.message });
  }
};
