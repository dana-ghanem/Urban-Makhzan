/** Normalise a keyword: trimmed, single spaces, no surrounding punctuation, lower-case (Latin letters). */
export function normalizeKeyword(text: string) {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[\s.,;:!?"'“”«»()\[\]{}\-–—،؛]+|[\s.,;:!?"'“”«»()\[\]{}\-–—،؛]+$/g, "")
    .toLowerCase()
    .slice(0, 60);
}

export function addKeyword(list: string[], text: string) {
  const k = normalizeKeyword(text);
  return k && !list.includes(k) ? [...list, k] : list;
}
