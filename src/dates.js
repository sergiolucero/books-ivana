// Display helpers: authors appear only with their year of death,
// preserving the typographic marks used in the book (“1890”, ¿?).
export function deathLabel(chapter) {
  if (!chapter) return ''
  if (chapter.id === 'apertura') return chapter.dates || '—'
  if (chapter.deathYear === '1890') return '“1890”'
  if (chapter.deathYear !== null && chapter.deathYear !== undefined && chapter.deathYear !== '') {
    return String(chapter.deathYear)
  }
  return '¿?'
}

export function deathSortYear(chapter) {
  const n = Number(chapter?.deathYear)
  return chapter?.deathYear !== null && chapter?.deathYear !== undefined && Number.isFinite(n)
    ? n
    : Infinity
}
