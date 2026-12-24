/* Readings archive head — same Inter display title as the writings list. */
export default function ReadingsPageHead() {
  return (
    <header className="rd-page-head">
      <h1 className="rd-page-title" style={{ viewTransitionName: 'readings-title' }}>readings.</h1>
    </header>
  )
}