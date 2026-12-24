import { lazy, Suspense } from 'react'
import WritingFeed from './WritingFeed'
import WritingsPageHead from './WritingsPageHead'

const AuthorBar = import.meta.env.DEV ? lazy(() => import('./AuthorBar.jsx')) : null

/* Every writing, one feed — same chrome and rhythm as home and readings. */
export default function WritingsPage() {
  return (
    <div className="wr-page">
      <WritingsPageHead tools={AuthorBar ? <Suspense fallback={null}><AuthorBar /></Suspense> : null} />
      <WritingFeed />
    </div>
  )
}