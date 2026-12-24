import { lazy, Suspense } from 'react'

const AuthorBar = import.meta.env.DEV ? lazy(() => import('./AuthorBar.jsx')) : null

/* Dev-only author controls — composed in WritingsPageHead beside the title. */
export default function WritingsPageToolbar() {
  if (!AuthorBar) return null
  return <Suspense fallback={null}><AuthorBar /></Suspense>
}