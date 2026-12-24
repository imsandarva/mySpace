/* Writings archive head — matches the home and readings voice. */
export default function WritingsPageHead({ tools = null }) {
  return (
    <header className="wr-page-head">
      <div className="wr-page-head-row">
        <h1 className="wr-page-title" style={{ viewTransitionName: 'writings-title' }}>writings.</h1>
        {tools}
      </div>
    </header>
  )
}