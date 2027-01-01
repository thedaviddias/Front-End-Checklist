/** Match Cmd/Ctrl+K, including the physical K key on non-Latin layouts. */
export function isPaletteShortcut(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.isComposing) {
    return false
  }

  // Keep the logical shortcut on layouts that move Latin letters (e.g. Dvorak).
  return (
    event.key.toLowerCase() === 'k' ||
    (event.code === 'KeyK' &&
      /^\p{Letter}$/u.test(event.key) &&
      !/\p{Script=Latin}/u.test(event.key))
  )
}
