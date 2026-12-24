import HomeLink from './HomeLink'

/* One story paragraph — plain strings and inline links in reading order. */
export default function StoryParagraph({ segments }) {
  return (
    <p>
      {segments.map((seg, i) => {
        if (typeof seg === 'string') return <span key={i}>{seg}</span>
        const { link, href, external } = seg
        return <HomeLink key={i} href={href} external={external}>{link}</HomeLink>
      })}
    </p>
  )
}