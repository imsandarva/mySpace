import ArticlePage from './ArticlePage'
import WritingsPage from './WritingsPage'

let listKept = false

/* List + piece share one stage so opening an article does not destroy the collection.
   Coming back then shows the same DOM, images, and scroll — not a remount that blinks on phones. */
export default function WritingsStage({ route }) {
  const reading = route.name === 'writing'
  if (route.name === 'writings') listKept = true

  return (
    <>
      {listKept ? (
        <div className="wr-stage-list" hidden={reading}>
          <WritingsPage live={!reading} />
        </div>
      ) : null}
      {reading ? <ArticlePage key={route.params.slug} route={route} /> : null}
    </>
  )
}
