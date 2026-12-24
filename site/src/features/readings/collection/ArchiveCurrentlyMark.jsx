import CurrentlyReading from '../CurrentlyReading'

/* Archive grid only — overlaid in the book→title gap; no document flow. */
export default function ArchiveCurrentlyMark() {
  return (
    <span className="bk-currently">
      <CurrentlyReading />
    </span>
  )
}