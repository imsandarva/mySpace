import { formatDateLong } from '../../lib/post/dates'

export default function WritingFeedDate({ writing }) {
  const label = formatDateLong(writing.published) || writing.date
  if (!label) return null
  return <time className="wr-feed-date" dateTime={writing.published}>{label}</time>
}