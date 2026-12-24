/* Readings archive head — same voice as the home screen, tuned for the shelf. */
export default function ReadingsPageHead({ count }) {
  return (
    <header className="rd-page-head">
      <h1 className="rd-page-title" style={{ viewTransitionName: 'readings-title' }}>readings</h1>
      <p className="rd-page-dek">
        {count} {count === 1 ? 'book' : 'books'} on the shelf — pick one to turn it in your hands.
      </p>
    </header>
  )
}