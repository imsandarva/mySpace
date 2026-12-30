import HomeLink from './HomeLink'

const gapClass = (gap) => (gap === 'line' ? 'is-gap-line' : gap === 'contact' ? 'is-gap-contact' : undefined)

/* One story block — strings, inline links, and optional line breaks in reading order. */
export default function StoryParagraph({ segments, gap }) {
  return (
    <p className={gapClass(gap)}>
      {segments.map((seg, i) => {
        if (typeof seg === 'string') return <span key={i}>{seg}</span>
        if (seg.br) return <br key={i} />
        const { link, href, external } = seg
        return <HomeLink key={i} href={href} external={external}>{link}</HomeLink>
      })}
    </p>
  )
}