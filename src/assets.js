// Resolve a public asset path against Vite's base so the build works
// under a subpath (GitHub Pages) or a custom domain.
export function asset(path) {
  if (!path) return ''
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/$/, '')}/${String(path).replace(/^\//, '')}`
}

export function chapterSlug(chapter) {
  return chapter.id
}
