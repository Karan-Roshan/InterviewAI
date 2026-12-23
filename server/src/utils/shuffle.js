// Returns a shuffled copy of an array (the original is not changed).
export function shuffle(items) {
  const copy = [...items];
  // Swap each item with a random earlier one.
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
