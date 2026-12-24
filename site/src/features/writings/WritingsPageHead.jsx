import WritingsPageToolbar from './WritingsPageToolbar'

/* Full-bleed head row: display title aligns with the feed column; dev tools hug the right edge. */
export default function WritingsPageHead() {
  return (
    <header className="wr-page-head">
      <div className="wr-page-head-row">
        <h1 className="wr-page-title" style={{ viewTransitionName: 'writings-title' }}>writings.</h1>
        <WritingsPageToolbar />
      </div>
    </header>
  )
}