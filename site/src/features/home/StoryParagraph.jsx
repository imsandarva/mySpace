import HomeLink from './HomeLink'

const gapClass = (gap) => (gap === 'line' ? 'is-gap-line' : gap === 'contact' ? 'is-gap-contact' : undefined)

/* Split at line breaks: each run between two `br` markers is one beat of the story. */
const beats = (segments) => segments.reduce((out, seg) => (seg.br ? out.push([]) : out[out.length - 1].push(seg), out), [[]])

const renderSegment = (seg, i) => {
  if (typeof seg === 'string') return <span key={i}>{seg}</span>
  const { link, href, external } = seg
  return <HomeLink key={i} href={href} external={external}>{link}</HomeLink>
}

/* One story block. Every beat is its own line-box, so a line break reads the same on desktop
   while a phone can open real space between the chapters (styles/home-mobile.css). */
export default function StoryParagraph({ segments, gap }) {
  return (
    <p className={gapClass(gap)}>
      {beats(segments).map((beat, i) => <span key={i} className="story-beat">{beat.map(renderSegment)}</span>)}
    </p>
  )
}
