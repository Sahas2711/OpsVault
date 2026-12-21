/** Escape user text so it is matched literally inside a RegExp. */
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function literalContains(value) {
  return new RegExp(escapeRegex(value), 'i');
}
